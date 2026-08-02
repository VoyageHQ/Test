import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CHANGELOG } from "@/lib/data/posts";
import { Markdown } from "@/components/markdown";
import { Avatar, Badge } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { ArrowLeft } from "@/components/icons";

export function generateStaticParams() {
  return CHANGELOG.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = CHANGELOG.find((e) => e.slug === slug);
  return entry ? { title: entry.title, description: entry.summary } : { title: "Not found" };
}

export default async function ChangelogEntryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = CHANGELOG.find((e) => e.slug === slug);
  if (!entry) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <Link
        href="/changelog"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-gray-900 hover:text-gray-1000"
      >
        <ArrowLeft size={14} /> Back to changelog
      </Link>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <time className="font-mono text-xs text-gray-700">{formatDate(entry.date)}</time>
        <Badge variant="gray-subtle">{entry.category}</Badge>
      </div>

      <h1 className="text-display-3 text-gray-1000">{entry.title}</h1>

      <div className="mt-6 flex items-center gap-3 border-b border-gray-400 pb-8">
        <div className="flex -space-x-1.5">
          {entry.authors.map((a) => (
            <Avatar key={a} name={a} size={26} className="ring-2 ring-background-100" />
          ))}
        </div>
        <span className="text-sm text-gray-900">{entry.authors.join(", ")}</span>
      </div>

      <div className="mt-8">
        <Markdown content={entry.body} />
      </div>
    </article>
  );
}
