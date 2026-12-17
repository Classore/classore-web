import { format, isValid } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";

import { mapApiToDisplay } from "@/lib/study-guides-data";
import { useGetAllBlogs, useGetAllCategories, type BlogCategory } from "@/queries/blog";

const POST_COUNT = 3;

const formatDate = (value: string) => {
  const date = new Date(value);
  return isValid(date) ? format(date, "MMM d, yyyy") : "";
};

const gridClass = "mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3";

function PostSkeletons() {
  return (
    <div className={gridClass} aria-busy="true" aria-label="Loading articles">
      {Array.from({ length: POST_COUNT }, (_, i) => (
        <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-white">
          <div className="h-40 w-full bg-gray-100" />
          <div className="space-y-2 p-5">
            <div className="h-4 w-full rounded bg-gray-100" />
            <div className="h-4 w-3/4 rounded bg-gray-100" />
            <div className="!mt-4 h-3 w-1/2 rounded bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function BlogSection() {
  const { data: blogsResponse, isPending, isError, isFetching, refetch } = useGetAllBlogs();
  const { data: categoriesResponse } = useGetAllCategories();

  const posts = useMemo(() => {
    const raw = blogsResponse?.data;
    if (!Array.isArray(raw)) return [];
    return raw
      .map(mapApiToDisplay)
      .sort((a, b) => (new Date(b.date).getTime() || 0) - (new Date(a.date).getTime() || 0))
      .slice(0, POST_COUNT);
  }, [blogsResponse]);

  const categoryNames = useMemo(() => {
    const raw: unknown = categoriesResponse;
    const list = Array.isArray(raw) ? raw : (raw as { data?: unknown } | undefined)?.data;
    if (!Array.isArray(list)) return new Map<string, string>();
    return new Map((list as BlogCategory[]).map((c) => [c.id, c.title]));
  }, [categoriesResponse]);

  return (
    <section id="blog" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-violet-700">Latest From Classore</p>
          <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">Tips, Updates & Insights</h2>
          <p className="mt-3 max-w-xl text-gray-500">
            Stay informed with the latest education tips and platform updates.
          </p>
        </div>
        <Link
          href="/dashboard/education-hub"
          className="shrink-0 text-sm font-semibold text-violet-700 hover:underline">
          View all articles →
        </Link>
      </div>

      {isPending ? (
        <PostSkeletons />
      ) : posts.length > 0 ? (
        <div className={gridClass}>
          {posts.map((post) => {
            const category = categoryNames.get(post.category);
            const date = formatDate(post.date);
            return (
              <Link
                key={post.id}
                href={`/dashboard/education-hub/${post.id}`}
                className="group block overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
                <div className="relative h-40 w-full overflow-hidden bg-gray-100">
                  <Image
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {category && (
                    <span className="absolute left-3 top-3 rounded-full bg-violet-900/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                      {category}
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="line-clamp-2 text-sm font-bold leading-snug text-gray-900 transition-colors group-hover:text-violet-700">
                    {post.title}
                  </h3>
                  <p className="mt-3 text-xs text-gray-400">
                    {date ? `${date} · ${post.readTime}` : post.readTime}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-gray-100 bg-gray-50 px-6 py-12 text-center">
          <p className="text-sm text-gray-500">
            {isError ? "We couldn't load the latest articles." : "New articles are on the way. Check back soon."}
          </p>
          {isError && (
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="mt-4 rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60">
              {isFetching ? "Retrying…" : "Try again"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
