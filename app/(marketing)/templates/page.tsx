"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  TEMPLATES,
  TEMPLATE_CSS,
  TEMPLATE_DATABASES,
  TEMPLATE_FRAMEWORKS,
  TEMPLATE_USE_CASES,
  type Template,
} from "@/lib/data/templates";
import { Badge, Button, Checkbox, EmptyState, Input } from "@/components/ui";
import { ArrowRight, Cross, GitHubIcon, Search } from "@/components/icons";
import { cn } from "@/lib/utils";

type FilterKey = "useCases" | "framework" | "css" | "database";

export default function TemplatesPage() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<FilterKey, string[]>>({
    useCases: [],
    framework: [],
    css: [],
    database: [],
  });

  const toggle = (key: FilterKey, value: string) =>
    setFilters((f) => ({
      ...f,
      [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
    }));

  const clearAll = () =>
    setFilters({ useCases: [], framework: [], css: [], database: [] });

  const activeCount = Object.values(filters).flat().length;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (q && !`${t.name} ${t.description} ${t.author} ${t.framework}`.toLowerCase().includes(q))
        return false;
      if (filters.useCases.length && !filters.useCases.some((u) => t.useCases.includes(u)))
        return false;
      if (filters.framework.length && !filters.framework.includes(t.framework)) return false;
      if (filters.css.length && !filters.css.some((c) => t.css.includes(c))) return false;
      if (filters.database.length && !filters.database.some((d) => t.database?.includes(d)))
        return false;
      return true;
    });
  }, [query, filters]);

  const featured = TEMPLATES.filter((t) => t.featured);

  return (
    <>
      <section className="border-b border-gray-400 py-14">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <h1 className="text-display-3 text-gray-1000">Find your Template</h1>
          <p className="mt-3 max-w-2xl text-base text-gray-900">
            Jumpstart your app development process with pre-built solutions from Vercel and our
            community.
          </p>

          <div className="mt-8 max-w-md">
            <Input
              placeholder="Search templates..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              prefix={<Search size={15} />}
              suffix={
                query ? (
                  <button onClick={() => setQuery("")} aria-label="Clear search">
                    <Cross size={14} />
                  </button>
                ) : undefined
              }
            />
          </div>
        </div>
      </section>

      {/* Featured strip */}
      {!query && activeCount === 0 && (
        <section className="border-b border-gray-400 py-10">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
            <h2 className="mb-5 text-heading-1 text-gray-1000">Featured</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {featured.map((t) => (
                <TemplateCard key={t.slug} template={t} compact />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-10">
        <div className="mx-auto flex max-w-[1400px] gap-10 px-4 sm:px-6">
          {/* Sidebar filters */}
          <aside className="hidden w-56 shrink-0 lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pb-10 pr-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-medium text-gray-1000">Filter</h2>
                {activeCount > 0 && (
                  <button
                    onClick={clearAll}
                    className="text-xs text-gray-900 underline underline-offset-2 hover:text-gray-1000"
                  >
                    Clear ({activeCount})
                  </button>
                )}
              </div>

              <FilterGroup
                title="Use Case"
                options={TEMPLATE_USE_CASES}
                selected={filters.useCases}
                onToggle={(v) => toggle("useCases", v)}
              />
              <FilterGroup
                title="Framework"
                options={TEMPLATE_FRAMEWORKS}
                selected={filters.framework}
                onToggle={(v) => toggle("framework", v)}
              />
              <FilterGroup
                title="CSS"
                options={TEMPLATE_CSS}
                selected={filters.css}
                onToggle={(v) => toggle("css", v)}
              />
              <FilterGroup
                title="Database"
                options={TEMPLATE_DATABASES}
                selected={filters.database}
                onToggle={(v) => toggle("database", v)}
              />
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-gray-900">
                {results.length} template{results.length === 1 ? "" : "s"}
              </p>
              {activeCount > 0 && (
                <div className="flex flex-wrap gap-2">
                  {Object.entries(filters).flatMap(([key, values]) =>
                    values.map((v) => (
                      <button
                        key={`${key}-${v}`}
                        onClick={() => toggle(key as FilterKey, v)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-gray-400 px-2.5 py-1 text-xs text-gray-1000 hover:border-gray-500"
                      >
                        {v}
                        <Cross size={11} />
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {results.length === 0 ? (
              <EmptyState
                title="No templates found"
                description="Try a different search term or clear your filters."
                action={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setQuery("");
                      clearAll();
                    }}
                  >
                    Reset filters
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((t) => (
                  <TemplateCard key={t.slug} template={t} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-gray-400 py-16">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2 className="text-display-3 text-gray-1000">Build your own</h2>
          <p className="mt-4 text-base text-gray-900">
            Submit a template to the Vercel marketplace and reach millions of developers.
          </p>
          <Button href="/contact" size="large" className="mt-7">
            Submit a Template
          </Button>
        </div>
      </section>
    </>
  );
}

function FilterGroup({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? options : options.slice(0, 8);

  return (
    <div className="mb-6 border-b border-gray-400 pb-5 last:border-0">
      <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-gray-700">{title}</p>
      <div className="flex flex-col gap-2">
        {visible.map((o) => (
          <Checkbox
            key={o}
            checked={selected.includes(o)}
            onCheckedChange={() => onToggle(o)}
            label={<span className="text-[13px]">{o}</span>}
          />
        ))}
      </div>
      {options.length > 8 && (
        <button
          onClick={() => setExpanded((e) => !e)}
          className="mt-2.5 text-xs text-gray-900 underline underline-offset-2 hover:text-gray-1000"
        >
          {expanded ? "Show less" : `Show ${options.length - 8} more`}
        </button>
      )}
    </div>
  );
}

function TemplateCard({ template, compact }: { template: Template; compact?: boolean }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-gray-400 bg-background-100 transition-colors hover:border-gray-500">
      {/* Preview */}
      <div
        className="relative flex h-32 items-center justify-center overflow-hidden border-b border-gray-400"
        style={{
          background: `radial-gradient(120% 120% at 50% 0%, ${template.accent}22 0%, transparent 70%)`,
        }}
      >
        <span
          className="text-3xl font-semibold tracking-[-0.04em]"
          style={{ color: template.accent === "#000000" ? undefined : template.accent }}
        >
          <span className={cn(template.accent === "#000000" && "text-gray-1000")}>
            {template.name
              .split(" ")
              .slice(0, 2)
              .map((w) => w[0])
              .join("")}
          </span>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium text-gray-1000">{template.name}</h3>
          <Badge variant="gray-subtle">{template.framework}</Badge>
        </div>
        <p className={cn("mt-2 flex-1 text-[13px] leading-relaxed text-gray-900", compact && "line-clamp-2")}>
          {template.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-xs text-gray-700">by {template.author}</span>
          <div className="flex items-center gap-1">
            <a
              href={template.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
              aria-label="View source"
            >
              <GitHubIcon size={14} />
            </a>
            <Link
              href={`/new?template=${template.slug}`}
              className="inline-flex items-center gap-1 rounded-md bg-gray-1000 px-2.5 py-1.5 text-xs font-medium text-background-100 transition-opacity hover:opacity-85"
            >
              Deploy
              <ArrowRight size={11} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
