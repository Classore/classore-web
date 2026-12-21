// Public contest data from the Classore CBT backend (test.classore.com).
const BASE_URL = (
	process.env.NEXT_PUBLIC_CBT_API_URL ||
	"https://classore-cbt-backend-224829194037.us-central1.run.app"
).replace(/\/+$/, "");

export const CBT_WEB_URL = "https://test.classore.com";

type ContestStatus = "live" | "upcoming" | "past";

export interface CbtContest {
	id: number;
	title: string;
	description: string | null;
	access_type: string | null;
	status: string;
	commencement_mode?: string;
	start_time: string | null;
	end_time: string | null;
	prize_pool: string | null;
	participants_count: number;
}

export interface CbtLeaderboardEntry {
	rank: number;
	name: string;
	avatarUrl: string | null;
	score: number;
}

export interface LandingContests {
	status: ContestStatus;
	contests: CbtContest[];
}

const MAX_CONTESTS = 4;

const get = async <T>(path: string, signal?: AbortSignal): Promise<T> => {
	const response = await fetch(`${BASE_URL}${path}`, { signal });
	if (!response.ok) throw new Error(`CBT API responded with ${response.status}`);
	return response.json();
};

const getContests = async (status: ContestStatus, signal?: AbortSignal) => {
	const data = await get<CbtContest[] | { results: CbtContest[] }>(
		`/api/user/contests/?status=${status}`,
		signal
	);
	const list = Array.isArray(data) ? data : data.results;
	return list
		.filter((c) => (c.access_type ?? "Public").toLowerCase() === "public")
		.filter((c) => !["paused", "cancelled", "archived", "draft"].includes(c.status.toLowerCase()));
};

/** Live contests if there are any, otherwise upcoming, otherwise the most recent past ones. */
export const getLandingContests = async (signal?: AbortSignal): Promise<LandingContests> => {
	for (const status of ["live", "upcoming"] as const) {
		const contests = await getContests(status, signal);
		if (contests.length) return { status, contests: contests.slice(0, MAX_CONTESTS) };
	}
	// Contests people actually took part in come first, so there is a leaderboard to show.
	const past = (await getContests("past", signal)).sort(
		(a, b) => Number(b.participants_count > 0) - Number(a.participants_count > 0)
	);
	return { status: "past", contests: past.slice(0, MAX_CONTESTS) };
};

// Keep only first name + last initial: this is shown on a public marketing page.
const toDisplayName = (name: unknown) => {
	const parts = String(name ?? "")
		.trim()
		.split(/[\s_.-]+/)
		.filter(Boolean);
	const first = parts[0];
	if (!first || first.includes("@")) return "Candidate";
	const capitalized = first.charAt(0).toUpperCase() + first.slice(1);
	return parts.length > 1
		? `${capitalized} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`
		: capitalized;
};

export const getContestLeaderboard = async (
	id: number,
	signal?: AbortSignal
): Promise<CbtLeaderboardEntry[]> => {
	const data = await get<{
		leaderboard?: {
			rank?: number | null;
			name?: string;
			avatar_url?: string | null;
			score?: number | string | null;
		}[];
	}>(`/api/user/contests/${id}/leaderboard/`, signal);

	return (data.leaderboard ?? []).slice(0, 5).map((entry, index) => ({
		rank: entry.rank || index + 1,
		name: toDisplayName(entry.name),
		avatarUrl: entry.avatar_url || null,
		score: Number(entry.score) || 0,
	}));
};
