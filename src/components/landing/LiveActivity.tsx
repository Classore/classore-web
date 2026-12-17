import { useQuery } from "@tanstack/react-query";
import { Award, GraduationCap, Trophy, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useLandingSession } from "@/hooks/use-landing-session";
import { getLandingActivity, type ActivityItem } from "@/queries/landing-activity";

const colorMap = {
  violet: "bg-violet-100 text-violet-700",
  green: "bg-green-100 text-green-600",
  orange: "bg-orange-100 text-orange-600",
  pink: "bg-pink-100 text-pink-600",
};

const cardClass = "w-56 shrink-0 rounded-2xl border border-gray-100 bg-white p-5 lg:w-auto lg:min-w-0";

const formatDate = (value: string | null) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : null;
};

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

function IconBadge({ icon: Icon, color }: { icon: LucideIcon; color: keyof typeof colorMap }) {
  return (
    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colorMap[color]}`}>
      <Icon className="h-5 w-5" />
    </div>
  );
}

function Avatar({ name, url }: { name: string; url: string | null }) {
  const [failed, setFailed] = useState(false);
  if (!url || failed) return <IconBadge icon={Award} color="orange" />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={name}
      onError={() => setFailed(true)}
      className="h-10 w-10 rounded-full object-cover"
    />
  );
}

function ActivityCard({ item }: { item: ActivityItem }) {
  switch (item.kind) {
    case "enrollments":
      return (
        <div className={cardClass}>
          <IconBadge icon={Users} color="violet" />
          <p className="mt-3 text-2xl font-extrabold text-gray-900">{item.total.toLocaleString()}</p>
          <p className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" /> Exam prep enrollments
          </p>
        </div>
      );
    case "popular":
      return (
        <div className={cardClass}>
          <IconBadge icon={GraduationCap} color="green" />
          <p className="mt-3 break-words text-sm text-gray-700">
            <span className="font-bold text-gray-900">
              {item.enrolled.toLocaleString()} {plural(item.enrolled, "learner", "learners")}
            </span>{" "}
            {plural(item.enrolled, "is", "are")} preparing for {item.name}
          </p>
          <p className="mt-2 text-[11px] text-gray-400">Most popular on Classore</p>
        </div>
      );
    case "score":
      return (
        <div className={cardClass}>
          <Avatar name={item.name} url={item.avatarUrl} />
          <p className="mt-3 break-words text-sm text-gray-700">
            <span className="font-bold text-gray-900">{item.name}</span> scored{" "}
            {item.score.toLocaleString()}
          </p>
          <p className="text-xs text-gray-400">in {item.exam} on Classore CBT</p>
          <p className="mt-2 text-[11px] text-gray-400">{item.period}</p>
        </div>
      );
    case "contest": {
      const ended = formatDate(item.endedAt);
      return (
        <div className={cardClass}>
          <IconBadge icon={Trophy} color="pink" />
          <p className="mt-3 break-words text-sm text-gray-700">
            <span className="font-bold text-gray-900">
              {item.participants.toLocaleString()} {plural(item.participants, "learner", "learners")}
            </span>{" "}
            joined {item.title}
          </p>
          <p className="text-xs text-gray-400">Contest on Classore CBT</p>
          {ended && <p className="mt-2 text-[11px] text-gray-400">{ended}</p>}
        </div>
      );
    }
  }
}

export default function LiveActivity() {
  const session = useLandingSession();
  const communityHref =
    session.status !== "signed-in"
      ? "/signin"
      : session.userType === "STUDENT"
        ? "/dashboard/community"
        : session.dashboardHref;
  const { data: items = [], isPending } = useQuery({
    queryKey: ["landing-activity"],
    queryFn: ({ signal }) => getLandingActivity(signal),
    staleTime: 5 * 60_000,
    refetchInterval: 5 * 60_000,
    retry: 1,
  });

  // Nothing real to show: leave the section out rather than show an empty shell.
  if (!isPending && !items.length) return null;

  return (
    <section className="bg-gray-50 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-violet-700">Live Activity</p>
          <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">Real People. Real Progress.</h2>
          <p className="mx-auto mt-3 max-w-xl text-gray-500">
            See what learners are achieving on Classore right now.
          </p>
        </div>

        <div
          aria-busy={isPending}
          className="no-scrollbar mt-10 flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible"
        >
          {isPending
            ? Array.from({ length: 5 }, (_, i) => (
                <div key={i} className={`${cardClass} animate-pulse`}>
                  <div className="h-10 w-10 rounded-xl bg-gray-100" />
                  <div className="mt-3 h-4 w-3/4 rounded bg-gray-100" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-gray-100" />
                </div>
              ))
            : items.map((item, i) => <ActivityCard key={`${item.kind}-${i}`} item={item} />)}
        </div>

        <div className="mt-8 text-center">
          <Link
            href={communityHref}
            className="inline-block rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Explore Community
          </Link>
        </div>
      </div>
    </section>
  );
}
