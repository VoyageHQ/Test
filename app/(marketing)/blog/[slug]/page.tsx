import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BLOG_POSTS } from "@/lib/data/posts";
import { Markdown } from "@/components/markdown";
import { extractHeadings } from "@/lib/headings";
import { DocsToc } from "@/components/docs/sidebar";
import { Avatar, Badge } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { ArrowLeft } from "@/components/icons";

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  return post ? { title: post.title, description: post.excerpt } : { title: "Not found" };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const headings = extractHeadings(post.body);
  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
      <div className="flex gap-10">
        <article className="min-w-0 flex-1 py-14 lg:max-w-3xl">
          <Link
            href="/blog"
            className="mb-8 inline-flex items-center gap-1.5 text-sm text-gray-900 hover:text-gray-1000"
          >
            <ArrowLeft size={14} /> Back to blog
          </Link>

          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Badge variant="gray-subtle">{post.category}</Badge>
            <time className="font-mono text-xs text-gray-700">{formatDate(post.date)}</time>
            <span className="text-xs text-gray-700">{post.readingTime}</span>
          </div>

          <h1 className="text-display-3 text-gray-1000">{post.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-gray-900">{post.excerpt}</p>

          <div className="mt-7 flex items-center gap-3 border-b border-gray-400 pb-8">
            <div className="flex -space-x-1.5">
              {post.authors.map((a) => (
                <Avatar key={a} name={a} size={28} className="ring-2 ring-background-100" />
              ))}
            </div>
            <span className="text-sm text-gray-900">{post.authors.join(", ")}</span>
          </div>

          <div className="mt-8">
            <Markdown content={post.body} />
          </div>

          <div className="mt-16 border-t border-gray-400 pt-10">
            <h2 className="mb-6 text-heading-1 text-gray-1000">Keep reading</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {related.map((p) => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="rounded-lg border border-gray-400 p-4 transition-colors hover:border-gray-500"
                >
                  <p className="text-sm font-medium text-gray-1000">{p.title}</p>
                  <p className="mt-2 line-clamp-2 text-xs text-gray-900">{p.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        </article>

        <aside className="hidden w-52 shrink-0 py-14 xl:block">
          <DocsToc headings={headings} />
        </aside>
      </div>
    </div>
  );
}
