import type { Metadata } from "next";
import Link from "next/link";
import { CHANGELOG } from "@/lib/data/posts";
import { Avatar, Badge } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { ArrowRight } from "@/components/icons";

export const metadata: Metadata = {
  title: "Changelog",
  description: "New updates and improvements to Vercel.",
};

export default function ChangelogPage() {
  return (
    <>
      <section className="border-b border-gray-400 py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h1 className="text-display-2 gradient-text">Changelog</h1>
          <p className="mt-4 text-lg text-gray-900">
            New updates and improvements to Vercel. Subscribe to the{" "}
            <Link href="/changelog/rss" className="text-gray-1000 underline underline-offset-4">
              RSS feed
            </Link>
            .
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ol className="relative border-l border-gray-400">
          {CHANGELOG.map((entry) => (
            <li key={entry.slug} className="relative mb-14 pl-8 last:mb-0">
              <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-background-100 bg-gray-600" />

              <div className="mb-3 flex flex-wrap items-center gap-3">
                <time className="font-mono text-xs text-gray-700">
                  {formatDate(entry.date)}
                </time>
                <Badge variant="gray-subtle">{entry.category}</Badge>
              </div>

              <h2 className="text-heading-1 text-gray-1000">
                <Link href={`/changelog/${entry.slug}`} className="hover:underline">
                  {entry.title}
                </Link>
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-gray-900">{entry.summary}</p>

              <div className="mt-5 flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1.5">
                    {entry.authors.map((a) => (
                      <Avatar key={a} name={a} size={22} className="ring-2 ring-background-100" />
                    ))}
                  </div>
                  <span className="text-xs text-gray-700">{entry.authors.join(", ")}</span>
                </div>
                <Link
                  href={`/changelog/${entry.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-1000 hover:underline"
                >
                  Read more <ArrowRight size={13} />
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
