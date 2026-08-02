"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { generateAnalytics, generateRuntimeLogs } from "@/lib/data/seed";
import { AreaChart, BarChart, RankedList, StatTile } from "@/components/dashboard/charts";
import { StatusDot } from "@/components/dashboard/status";
import { Badge, Card, Select } from "@/components/ui";
import { formatNumber, timeAgo } from "@/lib/utils";

export default function TeamObservabilityPage() {
  const store = useStore();
  const [range, setRange] = useState("7");

  const aggregate = useMemo(() => {
    const days = Number(range);
    const projects = store.teamProjects;

    // Sum every project's series into one team-wide view.
    const totals = new Map<string, number>();
    let visitors = 0;
    let pageViews = 0;

    for (const p of projects) {
      const a = generateAnalytics(p.id, days, Date.now());
      visitors += a.totals.visitors;
      pageViews += a.totals.pageViews;
      for (const point of a.series) {
        totals.set(point.date, (totals.get(point.date) ?? 0) + point.pageViews * 3.4);
      }
    }

    const series = [...totals.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, value]) => ({
        label: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        value: Math.floor(value),
      }));

    const perProject = projects
      .map((p) => {
        const a = generateAnalytics(p.id, days, Date.now());
        return {
          label: p.name,
          value: Math.floor(a.totals.pageViews * 3.4),
          pct: 0,
        };
      })
      .sort((a, b) => b.value - a.value);

    const maxProject = perProject.reduce((s, p) => s + p.value, 0) || 1;
    for (const p of perProject) p.pct = (p.value / maxProject) * 100;

    const logs = projects.flatMap((p) => generateRuntimeLogs(p.id, 60, Date.now()));
    const errors = logs.filter((l) => l.status >= 500).length;
    const statusBuckets = [
      { label: "2xx", value: logs.filter((l) => l.status < 300).length },
      { label: "3xx", value: logs.filter((l) => l.status >= 300 && l.status < 400).length },
      { label: "4xx", value: logs.filter((l) => l.status >= 400 && l.status < 500).length },
      { label: "5xx", value: errors },
    ];

    return {
      series,
      perProject,
      visitors,
      pageViews,
      edgeRequests: series.reduce((s, p) => s + p.value, 0),
      errorRate: (errors / Math.max(logs.length, 1)) * 100,
      statusBuckets,
    };
  }, [store.teamProjects, range]);

  const recentDeploys = useMemo(() => {
    const ids = new Set(store.teamProjects.map((p) => p.id));
    return store.deployments
      .filter((d) => ids.has(d.projectId))
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 8);
  }, [store.deployments, store.teamProjects]);

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-1 text-gray-1000">Observability</h1>
          <p className="mt-1 text-sm text-gray-900">
            Aggregate view across {store.teamProjects.length} project
            {store.teamProjects.length === 1 ? "" : "s"}
          </p>
        </div>
        <Select value={range} onChange={(e) => setRange(e.target.value)} className="w-auto min-w-[150px]">
          <option value="1">Last 24 hours</option>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
        </Select>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Edge Requests" value={formatNumber(aggregate.edgeRequests)} hint="team-wide" />
        <StatTile label="Visitors" value={formatNumber(aggregate.visitors)} hint="unique, cookie-free" />
        <StatTile label="Page Views" value={formatNumber(aggregate.pageViews)} hint="all projects" />
        <StatTile label="Error Rate" value={`${aggregate.errorRate.toFixed(2)}%`} hint="5xx responses" />
      </div>

      <Card className="mb-6">
        <div className="border-b border-gray-400 px-5 py-3.5">
          <h2 className="text-sm font-medium text-gray-1000">Requests over time</h2>
        </div>
        <div className="p-5">
          <AreaChart data={aggregate.series} valueLabel="edge requests" height={250} />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="border-b border-gray-400 px-5 py-3.5">
            <h2 className="text-sm font-medium text-gray-1000">Requests by project</h2>
          </div>
          <div className="p-5">
            <RankedList
              items={aggregate.perProject}
              labelHeader="Project"
              valueHeader="Requests"
              emptyLabel="No projects on this team"
            />
          </div>
        </Card>

        <Card>
          <div className="border-b border-gray-400 px-5 py-3.5">
            <h2 className="text-sm font-medium text-gray-1000">Status codes</h2>
          </div>
          <div className="p-5">
            <BarChart data={aggregate.statusBuckets} height={220} />
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="border-b border-gray-400 px-5 py-3.5">
          <h2 className="text-sm font-medium text-gray-1000">Recent deployments</h2>
        </div>
        <div className="divide-y divide-gray-300">
          {recentDeploys.map((d) => {
            const project = store.projects.find((p) => p.id === d.projectId)!;
            return (
              <Link
                key={d.id}
                href={`/dashboard/${project.name}/deployments/${d.id}`}
                className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-background-200"
              >
                <StatusDot state={d.state} />
                <span className="w-40 shrink-0 truncate text-[13px] text-gray-1000">
                  {project.name}
                </span>
                <span className="min-w-0 flex-1 truncate text-[13px] text-gray-900">
                  {d.commitMessage}
                </span>
                <Badge variant={d.target === "production" ? "blue-subtle" : "gray-subtle"}>
                  {d.target === "production" ? "Production" : "Preview"}
                </Badge>
                <span className="w-16 shrink-0 text-right text-xs text-gray-700">
                  {timeAgo(d.createdAt)}
                </span>
              </Link>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
