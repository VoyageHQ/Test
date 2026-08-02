import type { Metadata } from "next";
import Link from "next/link";
import { BLOG_POSTS } from "@/lib/data/posts";
import { Avatar, Badge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Blog",
  description: "Engineering, design, and product writing from the team at Vercel.",
};

export default function BlogPage() {
  const [featured, ...rest] = BLOG_POSTS;

  return (
    <>
      <section className="border-b border-gray-400 py-14">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <h1 className="text-display-2 gradient-text">Blog</h1>
          <p className="mt-4 max-w-2xl text-lg text-gray-900">
            Engineering, design, and product writing from the team building Vercel.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6">
        {/* Featured */}
        <Link
          href={`/blog/${featured.slug}`}
          className="group mb-12 block overflow-hidden rounded-xl border border-gray-400 transition-colors hover:border-gray-500"
        >
          <div className="grid md:grid-cols-2">
            <div
              className="hidden min-h-[240px] md:block"
              style={{
                background:
                  "radial-gradient(120% 120% at 20% 20%, rgba(121,40,202,0.25) 0%, transparent 60%), radial-gradient(120% 120% at 80% 80%, rgba(0,112,243,0.25) 0%, transparent 60%)",
              }}
            />
            <div className="p-8">
              <div className="mb-4 flex items-center gap-3">
                <Badge variant="gray-subtle">{featured.category}</Badge>
                <time className="font-mono text-xs text-gray-700">
                  {formatDate(featured.date)}
                </time>
              </div>
              <h2 className="text-display-3 text-gray-1000">{featured.title}</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-gray-900">{featured.excerpt}</p>
              <div className="mt-6 flex items-center gap-3">
                <div className="flex -space-x-1.5">
                  {featured.authors.map((a) => (
                    <Avatar key={a} name={a} size={24} className="ring-2 ring-background-100" />
                  ))}
                </div>
                <span className="text-xs text-gray-700">
                  {featured.authors.join(", ")} · {featured.readingTime}
                </span>
              </div>
            </div>
          </div>
        </Link>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col rounded-xl border border-gray-400 p-6 transition-colors hover:border-gray-500"
            >
              <div className="mb-4 flex items-center gap-3">
                <Badge variant="gray-subtle">{post.category}</Badge>
                <time className="font-mono text-xs text-gray-700">{formatDate(post.date)}</time>
              </div>
              <h2 className="text-heading-1 text-gray-1000 group-hover:underline">{post.title}</h2>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-gray-900">{post.excerpt}</p>
              <div className="mt-6 flex items-center gap-2.5">
                <div className="flex -space-x-1.5">
                  {post.authors.map((a) => (
                    <Avatar key={a} name={a} size={22} className="ring-2 ring-background-100" />
                  ))}
                </div>
                <span className="text-xs text-gray-700">{post.readingTime}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
