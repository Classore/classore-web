// Public activity for the landing page, combined from Classore web and Classore CBT.
import { axios } from "@/lib";
import { getLandingContests } from "./cbt-contests";

const CBT_API_URL = (
	process.env.NEXT_PUBLIC_CBT_API_URL ||
	"https://classore-cbt-backend-224829194037.us-central1.run.app"
).replace(/\/+$/, "");

export type ActivityItem =
	| { kind: "enrollments"; total: number }
	| { kind: "popular"; name: string; enrolled: number }
	| {
			kind: "score";
			name: string;
			avatarUrl: string | null;
			score: number;
			exam: string;
			period: "This month" | "All time";
	  }
	| { kind: "contest"; title: string; participants: number; endedAt: string | null };

type Score = Extract<ActivityItem, { kind: "score" }> & { userId: number };

const EXAMS = ["JAMB", "SAT", "IELTS", "WAEC", "TOEFL"];

// Keep only first name + last initial: this is shown on a public marketing page.
const toDisplayName = (name: unknown) => {
	const parts = String(name ?? "")
		.trim()
		.split(/[\s_.-]+/)
		.filter(Boolean);
	const first = parts[0];
	if (!first || first.includes("@")) return "A learner";
	const capitalized = first.charAt(0).toUpperCase() + first.slice(1);
	return parts.length > 1
		? `${capitalized} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`
		: capitalized;
};

const getExamScores = async (exam: string, period: string, signal?: AbortSignal) => {
	const query = new URLSearchParams({ exam_name: exam, period });
	const response = await fetch(`${CBT_API_URL}/api/user/exam/leaderboard/?${query}`, { signal });
	if (!response.ok) throw new Error(`CBT API responded with ${response.status}`);
	const data: {
		leaderboard?: {
			user_id: number;
			name?: string;
			avatar_url?: string | null;
			score?: number | null;
		}[];
	} = await response.json();
	return (data.leaderboard ?? []).filter((row) => Number(row.score) > 0);
};

/** The best scorer for each exam this month, or of all time if nobody has scored this month. */
const getTopScores = async (signal?: AbortSignal): Promise<Score[]> => {
	const results = await Promise.allSettled(
		EXAMS.map(async (exam) => {
			let period: Score["period"] = "This month";
			let rows = await getExamScores(exam, "This Month", signal);
			if (!rows.length) {
				period = "All time";
				rows = await getExamScores(exam, "Overall", signal);
			}
			return rows.map(
				(row): Score => ({
					kind: "score",
					userId: row.user_id,
					name: toDisplayName(row.name),
					avatarUrl: row.avatar_url || null,
					score: Number(row.score),
					exam,
					period,
				})
			);
		})
	);
	if (results.every((r) => r.status === "rejected")) throw new Error("CBT API unavailable");

	// One card per learner, so the same person doesn't fill the section.
	const seen = new Set<number>();
	const scores: Score[] = [];
	for (const result of results) {
		if (result.status !== "fulfilled") continue;
		const best = result.value.find((score) => !seen.has(score.userId));
		if (best) {
			seen.add(best.userId);
			scores.push(best);
		}
	}
	return scores;
};

const getBundleActivity = async (signal?: AbortSignal): Promise<ActivityItem[]> => {
	const response = await axios.get<{
		data: {
			data: {
				examinationbundle_name: string;
				examinationbundle_isblocked?: boolean;
				examinationbundle_isdeleted?: boolean;
				enrolled?: number | string;
			}[];
		};
	}>("/school/exams/fetch-exam-bundles", { signal, params: { take: 50 } });

	const bundles = response.data.data.data
		.filter((b) => !b.examinationbundle_isblocked && !b.examinationbundle_isdeleted)
		.map((b) => ({
			name: b.examinationbundle_name.toUpperCase(),
			enrolled: Number(b.enrolled) || 0,
		}))
		.filter((b) => b.enrolled > 0)
		.sort((a, b) => b.enrolled - a.enrolled);
	if (!bundles.length) return [];

	return [
		{ kind: "enrollments", total: bundles.reduce((sum, b) => sum + b.enrolled, 0) },
		{ kind: "popular", ...bundles[0] },
	];
};

const getContestActivity = async (signal?: AbortSignal): Promise<ActivityItem[]> => {
	const { contests } = await getLandingContests(signal);
	const contest = contests.find((c) => c.participants_count > 0);
	return contest
		? [
				{
					kind: "contest",
					title: contest.title,
					participants: contest.participants_count,
					endedAt: contest.end_time,
				},
		  ]
		: [];
};

export const getLandingActivity = async (signal?: AbortSignal): Promise<ActivityItem[]> => {
	const [bundles, scores, contest] = await Promise.allSettled([
		getBundleActivity(signal),
		getTopScores(signal),
		getContestActivity(signal),
	]);
	if ([bundles, scores, contest].every((r) => r.status === "rejected")) {
		throw new Error("No activity source is available");
	}

	const [enrollments, popular] = bundles.status === "fulfilled" ? bundles.value : [];
	const top = scores.status === "fulfilled" ? scores.value : [];
	const contestItem = contest.status === "fulfilled" ? contest.value[0] : undefined;

	// Alternate the sources; spare scorers fill in for anything that is missing.
	const preferred = [enrollments, top[0], popular, top[1], contestItem, ...top.slice(2)];
	return preferred.filter((item): item is ActivityItem => Boolean(item)).slice(0, 5);
};
