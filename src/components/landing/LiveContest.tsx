import { useQuery } from "@tanstack/react-query";
import { Calendar, Clock, Trophy, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  CBT_WEB_URL,
  getContestLeaderboard,
  getLandingContests,
  type CbtContest,
  type LandingContests,
} from "@/queries/cbt-contests";

const formatPrize = (prize: string | null) => {
  const value = prize?.trim();
  if (!value) return null;
  return /^\d+(\.\d+)?$/.test(value) ? `₦${Number(value).toLocaleString("en-NG")}` : value;
};

const parseTime = (value: string | null) => {
  const ms = value ? new Date(value).getTime() : NaN;
  return Number.isFinite(ms) ? ms : null;
};

const formatRemaining = (ms: number) => {
  const minutes = Math.floor(ms / 60000);
  return `${Math.floor(minutes / 1440)}D : ${Math.floor((minutes % 1440) / 60)}H : ${minutes % 60}M`;
};

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function scheduleLabel(contest: CbtContest, status: LandingContests["status"], now: number) {
  const start = parseTime(contest.start_time);
  const end = parseTime(contest.end_time);
  if (status === "live") return end && end > now ? `Ends in ${formatRemaining(end - now)}` : "Live now";
  if (status === "upcoming") return start && start > now ? `Starts in ${formatRemaining(start - now)}` : "Starting soon";
  return end
    ? `Ended ${new Date(end).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`
    : "Ended";
}

const badges = { live: "Live now", upcoming: "Upcoming", past: "Recently ended" };
const actions = { live: "Join Contest", upcoming: "View Contest", past: "View Results" };

const cardClass =
  "relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1C0836] via-[#2A0E4E] to-[#16062C] p-6 sm:p-8 text-white lg:col-span-3 flex flex-col justify-between shadow-xl min-h-[20rem]";

function Trophies() {
  return (
    <div className="hidden sm:block absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 w-48 h-48 lg:w-56 lg:h-56 pointer-events-none">
      <Image
        src="/assets/images/jamb-challenge-trophy.png"
        alt=""
        fill
        sizes="(max-width: 1024px) 192px, 224px"
        className="object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.5)]"
      />
    </div>
  );
}

function ContestCard({
  contest,
  status,
}: {
  contest: CbtContest;
  status: LandingContests["status"];
}) {
  const now = useNow();
  const prize = formatPrize(contest.prize_pool);
  const href =
    status === "past"
      ? `${CBT_WEB_URL}/contest/leaderboard?contestId=${contest.id}`
      : `${CBT_WEB_URL}/contest/details?id=${contest.id}`;

  return (
    <div className={cardClass}>
      <div className="absolute top-0 right-0 w-72 h-72 bg-violet-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 sm:max-w-[58%]">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-violet-100">
          {status === "live" && <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />}
          {badges[status]}
        </span>
        <h3 className="mt-3 text-xl sm:text-2xl font-bold text-white break-words">{contest.title}</h3>
        {contest.description && (
          <p className="mt-1 text-xs sm:text-sm text-violet-200 line-clamp-2">{contest.description}</p>
        )}

        {prize && (
          <div className="mt-5">
            <span className="inline-block rounded-md bg-orange-500 px-3 py-1 text-xs font-bold text-white shadow-sm">
              Prize Pool
            </span>
            <p
              className={`mt-2 font-extrabold text-white tracking-tight break-words ${
                prize.length > 14 ? "text-xl sm:text-2xl" : "text-3xl sm:text-4xl"
              }`}>
              {prize}
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2 text-xs sm:text-sm text-violet-100">
          <span className="flex items-center gap-1.5">
            {status === "past" ? (
              <Calendar className="h-4 w-4 text-orange-400" />
            ) : (
              <Clock className="h-4 w-4 text-orange-400" />
            )}
            {scheduleLabel(contest, status, now)}
          </span>
          {contest.participants_count > 0 && (
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-violet-300" /> Participants{" "}
              {contest.participants_count.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      <div className="mt-7 relative z-10">
        <Link
          href={href}
          className="inline-block w-full sm:w-auto text-center rounded-xl bg-orange-500 px-8 py-3 text-sm font-bold text-white shadow-md hover:bg-orange-600 transition-colors">
          {actions[status]}
        </Link>
      </div>

      <Trophies />
    </div>
  );
}

function Leaderboard({ contest }: { contest: CbtContest | undefined }) {
  const id = contest?.id;
  const { data: leaders = [], isFetching } = useQuery({
    queryKey: ["cbt-contest-leaderboard", id],
    queryFn: ({ signal }) => getContestLeaderboard(id as number, signal),
    enabled: id !== undefined,
    staleTime: 60_000,
  });

  return (
    <div className="rounded-3xl border border-gray-100 p-6 shadow-sm lg:col-span-2 flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-violet-700">Leaderboard</p>
          <h3 className="font-bold text-gray-900">Top Performers</h3>
        </div>
        {leaders.length > 0 && (
          <Link
            href={`${CBT_WEB_URL}/contest/leaderboard?contestId=${id}`}
            className="text-xs font-semibold text-violet-700 hover:underline">
            View Full →
          </Link>
        )}
      </div>

      {leaders.length > 0 ? (
        <div className="mt-4 space-y-1">
          {leaders.map((l, index) => (
            <div key={index} className="flex items-center gap-3 rounded-xl px-2 py-2">
              <span className="w-4 text-sm font-semibold text-gray-400">{l.rank}</span>
              {l.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={l.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                  {l.name.charAt(0)}
                </div>
              )}
              <span className="flex-1 min-w-0 truncate text-sm font-medium text-gray-800">{l.name}</span>
              <span className="text-sm font-semibold text-gray-500">{l.score.toLocaleString()} pts</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-700">
            <Trophy className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm text-gray-500">
            {isFetching ? "Loading rankings…" : "Rankings will appear here once scores are in."}
          </p>
        </div>
      )}
    </div>
  );
}

export default function LiveContest() {
  const { data, isPending } = useQuery({
    queryKey: ["cbt-landing-contests"],
    queryFn: ({ signal }) => getLandingContests(signal),
    staleTime: 60_000,
    refetchInterval: 120_000,
  });
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const contests = data?.contests ?? [];
  const contest = contests.find((c) => c.id === selectedId) ?? contests[0];

  return (
    <section id="contests" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-700">Live Contest</p>
        <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">Compete. Win. Get Rewarded.</h2>
        <p className="mx-auto mt-3 max-w-xl text-gray-500">
          Join exciting contests, climb the leaderboard and win amazing prizes.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-5">
        {data && contest ? (
          <ContestCard contest={contest} status={data.status} />
        ) : isPending ? (
          <div className={`${cardClass} animate-pulse`} aria-busy="true" aria-label="Loading contests" />
        ) : (
          <div className={cardClass}>
            <div className="relative z-10 sm:max-w-[58%]">
              <h3 className="text-xl sm:text-2xl font-bold">New contests are on the way</h3>
              <p className="mt-2 text-sm text-violet-200">
                Head to the Contest Zone to see what&apos;s coming and get ready to compete.
              </p>
            </div>
            <div className="mt-7 relative z-10">
              <Link
                href={`${CBT_WEB_URL}/contest`}
                className="inline-block w-full sm:w-auto text-center rounded-xl bg-orange-500 px-8 py-3 text-sm font-bold text-white shadow-md hover:bg-orange-600 transition-colors">
                Explore Contests
              </Link>
            </div>
            <Trophies />
          </div>
        )}

        <Leaderboard contest={contest} />
      </div>

      {contests.length > 1 && (
        <div className="flex items-center justify-center gap-1 mt-4">
          {contests.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-label={`Show ${c.title}`}
              aria-current={c.id === contest?.id}
              onClick={() => setSelectedId(c.id)}
              className="p-1.5">
              <span
                className={`block h-1.5 rounded-full transition-all ${
                  c.id === contest?.id ? "w-5 bg-violet-700" : "w-1.5 bg-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
      )}

      <div className="mt-8 text-center">
        <Link
          href={`${CBT_WEB_URL}/contest`}
          className="inline-block rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50">
          View All Contests
        </Link>
      </div>
    </section>
  );
}
