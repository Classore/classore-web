import React from "react";
import Image from "next/image";
import { Play, X } from "lucide-react";

type VideoStory = {
  name: string;
  score: string;
  detail: string;
  videoId: string;
  orientation: "portrait" | "landscape";
  poster: string;
};

const stories: VideoStory[] = [
  {
    name: "Glory",
    score: "8.5",
    detail: "IELTS band, up from 5.5",
    videoId: "G1mTZOcN2GQ",
    orientation: "portrait",
    poster: "/assets/images/testimonials/glory.jpg",
  },
  {
    name: "Victor",
    score: "1590",
    detail: "SAT score",
    videoId: "r7K516EWJ68",
    orientation: "landscape",
    poster: "/assets/images/testimonials/victor.jpg",
  },
  {
    name: "Nonso",
    score: "328",
    detail: "JAMB score",
    videoId: "HT5DexGmgOo",
    orientation: "landscape",
    poster: "/assets/images/testimonials/nonso.jpg",
  },
  {
    name: "Austin",
    score: "297",
    detail: "JAMB score",
    videoId: "-D_dW4C5RV4",
    orientation: "landscape",
    poster: "/assets/images/testimonials/austin.jpg",
  },
];

export default function Testimonials() {
  const [active, setActive] = React.useState<VideoStory | null>(null);
  const dialogRef = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    if (active) dialogRef.current?.showModal();
  }, [active]);

  const close = () => dialogRef.current?.close();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-700">Top Students, Real Results</p>
        <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">Loved by Thousands of Learners</h2>
        <p className="mx-auto mt-3 max-w-xl text-gray-500">Watch students tell their own stories.</p>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {stories.map((story) => (
          <li key={story.videoId}>
            <button
              type="button"
              onClick={() => setActive(story)}
              aria-label={`Play video: ${story.name}, ${story.score} ${story.detail}`}
              className="group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-2xl bg-[#281745] text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700"
            >
              <Image
                src={story.poster}
                alt=""
                fill
                sizes="(min-width: 1024px) 300px, 50vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <span className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-violet-700 shadow-md">
                <Play aria-hidden="true" className="ml-0.5 h-4 w-4 fill-current" />
              </span>
              <span className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-4">
                <span className="block text-3xl font-extrabold leading-none text-amber-300 sm:text-4xl">
                  {story.score}
                </span>
                <span className="mt-1.5 block text-sm font-semibold leading-snug">
                  {story.name}, {story.detail}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {/* YouTube is only loaded once a visitor presses play. */}
      <dialog
        ref={dialogRef}
        onClose={() => setActive(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        aria-label={active ? `${active.name}'s story` : undefined}
        className={`m-auto w-[calc(100%-2rem)] rounded-2xl bg-white p-0 backdrop:bg-black/80 ${
          active?.orientation === "portrait" ? "max-w-[min(24rem,45vh)]" : "max-w-3xl"
        }`}
      >
        {active && (
          <div className="p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-gray-900">
                {active.name}: {active.score} {active.detail}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Close video"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${active.videoId}?autoplay=1&rel=0&playsinline=1`}
              title={`${active.name}'s story`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              className={`w-full rounded-xl bg-black ${
                active.orientation === "portrait" ? "aspect-[9/16]" : "aspect-video"
              }`}
            />
          </div>
        )}
      </dialog>
    </section>
  );
}
