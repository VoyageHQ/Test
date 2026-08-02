"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { StatusDot } from "@/components/dashboard/status";
import { Avatar, Badge, Card, EmptyState, Input, Select } from "@/components/ui";
import { Layers, Search } from "@/components/icons";
import { formatDateTime, timeAgo } from "@/lib/utils";

export default function ActivityPage() {
  const store = useStore();
  const [query, setQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");

  // Build the feed from live deployment state so new deploys show up here too.
  const events = useMemo(() => {
    const teamProjectIds = new Set(store.teamProjects.map((p) => p.id));

    return store.deployments
      .filter((d) => teamProjectIds.has(d.projectId))
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 80)
      .map((d) => {
        const project = store.projects.find((p) => p.id === d.projectId)!;
        return {
          id: d.id,
          ts: d.createdAt,
          actor: d.authorName,
          project,
          deployment: d,
          action:
            d.state === "ERROR"
              ? "failed to deploy"
              : d.target === "production"
                ? "deployed to production"
                : "created a preview deployment for",
        };
      });
  }, [store.deployments, store.projects, store.teamProjects]);

  const filtered = events.filter((e) => {
    if (projectFilter !== "all" && e.project.id !== projectFilter) return false;
    const q = query.trim().toLowerCase();
    if (
      q &&
      !`${e.actor} ${e.project.name} ${e.deployment.commitMessage} ${e.deployment.branch}`
        .toLowerCase()
        .includes(q)
    )
      return false;
    return true;
  });

  // Group by calendar day, as the real activity feed does.
  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const e of filtered) {
      const key = new Date(e.ts).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      });
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(e);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-heading-1 text-gray-1000">Activity</h1>
        <p className="mt-1 text-sm text-gray-900">
          Everything that happened across {store.currentTeam.name}
        </p>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="min-w-[220px] max-w-md flex-1">
          <Input
            placeholder="Search activity…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            prefix={<Search size={15} />}
          />
        </div>
        <Select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="w-auto min-w-[180px]"
        >
          <option value="all">All Projects</option>
          {store.teamProjects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </div>

      {grouped.length === 0 ? (
        <EmptyState
          icon={<Layers size={30} />}
          title="No activity"
          description="Deployments and team changes will appear here."
        />
      ) : (
        <div className="flex flex-col gap-6">
          {grouped.map(([day, items]) => (
            <div key={day}>
              <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-gray-700">
                {day}
              </p>
              <Card>
                <div className="divide-y divide-gray-300">
                  {items.map((e) => (
                    <div key={e.id} className="flex items-center gap-3 px-5 py-3.5">
                      <Avatar name={e.actor} size={26} />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px]">
                          <span className="font-medium text-gray-1000">{e.actor}</span>{" "}
                          <span className="text-gray-900">{e.action}</span>{" "}
                          <Link
                            href={`/dashboard/${e.project.name}`}
                            className="font-medium text-gray-1000 hover:underline"
                          >
                            {e.project.name}
                          </Link>
                        </p>
                        <p className="mt-0.5 truncate text-xs text-gray-700">
                          {e.deployment.branch} · {e.deployment.commitMessage}
                        </p>
                      </div>

                      <Badge
                        variant={e.deployment.target === "production" ? "blue-subtle" : "gray-subtle"}
                      >
                        {e.deployment.target === "production" ? "Production" : "Preview"}
                      </Badge>

                      <StatusDot state={e.deployment.state} />

                      <Link
                        href={`/dashboard/${e.project.name}/deployments/${e.deployment.id}`}
                        className="w-16 shrink-0 text-right text-xs text-gray-700 hover:text-gray-1000"
                        title={formatDateTime(e.ts)}
                      >
                        {timeAgo(e.ts)}
                      </Link>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
