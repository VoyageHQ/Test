import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allDocSlugs, getDocPage } from "@/lib/data/docs";
import { Markdown } from "@/components/markdown";
import { extractHeadings } from "@/lib/headings";
import { DocsToc } from "@/components/docs/sidebar";
import { ArrowLeft, ArrowRight, ChevronRight, GitHubIcon } from "@/components/icons";

type Params = { slug?: string[] };

export function generateStaticParams(): Params[] {
  return allDocSlugs().map((slug) => ({
    slug: slug === "" ? undefined : slug.split("/"),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getDocPage((slug ?? []).join("/"));
  if (!page) return { title: "Not found" };
  return {
    title: `${page.title} – Vercel Docs`,
    description: `${page.title} documentation on Vercel.`,
  };
}

export default async function DocPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const key = (slug ?? []).join("/");
  const page = getDocPage(key);
  if (!page) notFound();

  const headings = extractHeadings(page.content);

  return (
    <div className="flex gap-10">
      <article className="min-w-0 flex-1 py-10">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-1.5 text-[13px] text-gray-700">
          <Link href="/docs" className="hover:text-gray-1000">
            Docs
          </Link>
          <ChevronRight size={12} />
          <span>{page.section}</span>
          {page.slug !== "" && (
            <>
              <ChevronRight size={12} />
              <span className="text-gray-1000">{page.title}</span>
            </>
          )}
        </nav>

        <Markdown content={page.content} />

        {/* Feedback */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-400 bg-background-200 px-5 py-4">
          <p className="text-sm text-gray-900">Was this helpful?</p>
          <div className="flex items-center gap-2">
            <button className="rounded-md border border-gray-400 px-3 py-1.5 text-sm text-gray-1000 transition-colors hover:bg-gray-100">
              Yes
            </button>
            <button className="rounded-md border border-gray-400 px-3 py-1.5 text-sm text-gray-1000 transition-colors hover:bg-gray-100">
              No
            </button>
            <a
              href="https://github.com/vercel/vercel"
              target="_blank"
              rel="noreferrer"
              className="ml-2 inline-flex items-center gap-1.5 text-sm text-gray-900 hover:text-gray-1000"
            >
              <GitHubIcon size={14} />
              Edit this page
            </a>
          </div>
        </div>

        {/* Prev / next */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {page.prev ? (
            <Link
              href={`/docs/${page.prev.slug}`}
              className="group flex flex-col gap-1 rounded-lg border border-gray-400 p-4 transition-colors hover:border-gray-500"
            >
              <span className="flex items-center gap-1.5 text-xs text-gray-700">
                <ArrowLeft size={12} /> Previous
              </span>
              <span className="text-sm font-medium text-gray-1000">{page.prev.title}</span>
            </Link>
          ) : (
            <div />
          )}
          {page.next && (
            <Link
              href={`/docs/${page.next.slug}`}
              className="group flex flex-col items-end gap-1 rounded-lg border border-gray-400 p-4 text-right transition-colors hover:border-gray-500"
            >
              <span className="flex items-center gap-1.5 text-xs text-gray-700">
                Next <ArrowRight size={12} />
              </span>
              <span className="text-sm font-medium text-gray-1000">{page.next.title}</span>
            </Link>
          )}
        </div>
      </article>

      <aside className="hidden w-52 shrink-0 py-10 xl:block">
        <DocsToc headings={headings} />
      </aside>
    </div>
  );
}
