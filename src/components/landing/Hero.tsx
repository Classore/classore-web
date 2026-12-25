import Image from "next/image";
import Link from "next/link";
import { Zap, Download, Heart, MonitorSmartphone } from "lucide-react";
import { useStudentCount } from "@/queries/cbt-stats";
import { useLandingSession } from "@/hooks/use-landing-session";
import PhoneMockup from "./PhoneMockup";

// A few photos look like a community; one or two look like a mistake.
const MIN_AVATARS = 3;

// Below this a number is weaker social proof than no number.
const MIN_COUNT_TO_SHOW = 100;

interface HeroProps {
  onOpenDownloadModal?: () => void;
  /** Profile photos of real users who uploaded one. */
  avatars?: string[];
}

export default function Hero({ onOpenDownloadModal, avatars = [] }: HeroProps) {
  const { data: students } = useStudentCount();
  const session = useLandingSession();
  const showCount = students !== undefined && students >= MIN_COUNT_TO_SHOW;

  return (
    <section className="relative overflow-hidden bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-4 pt-8 pb-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:pt-14 lg:pb-16 lg:px-8">
        {/* Left Column: Headline, CTAs, Social Proof */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left lg:col-span-6 lg:pt-10">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-orange-700">
            <Heart aria-hidden="true" className="h-3.5 w-3.5 shrink-0 fill-orange-500 text-orange-500" />
            1% of every payment helps a child return to school.
          </p>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3.5 py-1.5 text-xs font-semibold text-violet-700 shadow-sm">
            <Zap className="h-3.5 w-3.5 fill-violet-700 text-violet-700" />
            <span>New: JAMB Challenge 2025 is Live! Win amazing prizes</span>
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-gray-900 sm:text-5xl lg:text-[3.35rem]">
            Learn. Practice.
            <br />
            <span className="text-violet-700">Succeed.</span>
          </h1>

          <p className="mt-4 max-w-md text-base leading-relaxed text-gray-600 sm:text-lg">
            Classore is your all-in-one learning and test preparation platform. Learn with
            videos, practice with CBT, compete with others and achieve your best.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3 w-full sm:w-auto">
            <Link
              href={session.status === "signed-in" ? session.dashboardHref : "/signup"}
              className={`inline-flex items-center justify-center rounded-xl bg-violet-700 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-violet-800 ${session.status === "loading" ? "invisible" : ""}`}
            >
              {session.status === "signed-in" ? session.ctaLabel : "Get Started Free"}
            </Link>
            <button
              type="button"
              onClick={onOpenDownloadModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-3.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              Download App <Download className="h-4 w-4" />
            </button>
            <a
              href="https://test.classore.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3.5 text-sm font-semibold text-violet-700 transition-colors hover:bg-violet-100"
            >
              Practice CBT Online <MonitorSmartphone aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-8 flex items-center justify-center lg:justify-start gap-3">
            {avatars.length >= MIN_AVATARS && (
              <div className="flex -space-x-2.5">
                {avatars.map((src) => (
                  <Image
                    key={src}
                    src={src}
                    alt="Classore student"
                    width={38}
                    height={38}
                    className="h-9 w-9 rounded-full border-2 border-white object-cover shadow-sm"
                  />
                ))}
              </div>
            )}
            <p className="text-xs sm:text-sm text-gray-600 leading-snug text-left">
              Join{" "}
              {showCount && (
                <>
                  <span className="font-bold text-gray-900">{students.toLocaleString("en-US")}+</span>{" "}
                </>
              )}
              students
              <br /> already learning on Classore
            </p>
          </div>
        </div>

        {/* Right Column: Phone Mockup */}
        <div className="flex items-center justify-center lg:col-span-6 lg:-mt-2">
          <PhoneMockup />
        </div>
      </div>
    </section>
  );
}
