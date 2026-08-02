"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DOCS_NAV, searchDocs } from "@/lib/data/docs";
import { Badge, Kbd } from "@/components/ui";
import { ChevronDown, Search } from "@/components/icons";
import { cn, slugify } from "@/lib/utils";
import type { Heading } from "@/lib/headings";

export function DocsSidebar() {
  const pathname = usePathname();
  const current = pathname.replace(/^\/docs\/?/, "");
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const results = useMemo(() => searchDocs(query), [query]);

  return (
    <nav className="flex flex-col gap-1 pb-16">
      <div className="sticky top-16 z-10 -mx-2 bg-background-100 px-2 pb-4 pt-6">
        <div className="flex h-9 items-center gap-2 rounded-md border border-gray-400 bg-background-100 px-3 focus-within:border-gray-1000">
          <Search size={14} className="shrink-0 text-gray-700" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documentation"
            className="w-full bg-transparent text-sm text-gray-1000 outline-none placeholder:text-gray-700"
          />
          {!query && <Kbd>⌘K</Kbd>}
        </div>
      </div>

      {query ? (
        <div className="flex flex-col gap-1">
          <p className="px-2 py-1 text-xs text-gray-700">
            {results.length} result{results.length === 1 ? "" : "s"}
          </p>
          {results.map((r) => (
            <Link
              key={r.slug}
              href={`/docs/${r.slug}`}
              onClick={() => setQuery("")}
              className="rounded-md px-2 py-2 transition-colors hover:bg-gray-100"
            >
              <p className="text-sm text-gray-1000">{r.title}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-gray-700">{r.excerpt}</p>
            </Link>
          ))}
        </div>
      ) : (
        DOCS_NAV.map((section) => {
          const isCollapsed = collapsed[section.title];
          return (
            <div key={section.title} className="mb-1">
              <button
                onClick={() =>
                  setCollapsed((c) => ({ ...c, [section.title]: !c[section.title] }))
                }
                className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-[13px] font-medium text-gray-1000 hover:bg-gray-100"
              >
                {section.title}
                <ChevronDown
                  size={13}
                  className={cn("text-gray-700 transition-transform", isCollapsed && "-rotate-90")}
                />
              </button>
              {!isCollapsed && (
                <div className="mt-0.5 flex flex-col border-l border-gray-400 pl-3 ml-2">
                  {section.items.map((item) => {
                    const active = current === item.slug;
                    return (
                      <Link
                        key={item.slug || "index"}
                        href={`/docs/${item.slug}`}
                        className={cn(
                          "relative -ml-[13px] flex items-center gap-2 border-l py-1.5 pl-3 text-[13px] transition-colors",
                          active
                            ? "border-gray-1000 text-gray-1000"
                            : "border-transparent text-gray-900 hover:text-gray-1000"
                        )}
                      >
                        {item.title}
                        {item.badge && <Badge variant="blue-subtle">{item.badge}</Badge>}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })
      )}
    </nav>
  );
}

/* ---------------------------------------------------------- Table of contents */

export function DocsToc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 }
    );

    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <div className="sticky top-24 pb-16">
      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-700">
        On this page
      </p>
      <ul className="flex flex-col gap-0.5 border-l border-gray-400">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className={cn(
                "-ml-px block border-l py-1 text-[13px] leading-snug transition-colors",
                h.depth === 3 ? "pl-6" : "pl-3",
                active === h.id
                  ? "border-gray-1000 text-gray-1000"
                  : "border-transparent text-gray-900 hover:text-gray-1000"
              )}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { slugify };
