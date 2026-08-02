"use client";

import { useMemo, useState } from "react";
import { generateAnalytics, generateRuntimeLogs } from "@/lib/data/seed";
import { REGION_FLAGS, REGION_NAMES } from "@/lib/data/frameworks";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { AreaChart, BarChart, RankedList, StatTile } from "@/components/dashboard/charts";
import { Card, Select, Tabs } from "@/components/ui";
import { formatNumber, seededRandom } from "@/lib/utils";

export default function ObservabilityPage() {
  const project = useProjectParam();
  const [range, setRange] = useState("7");
  const [tab, setTab] = useState("overview");

  const analytics = useMemo(
    () => (project ? generateAnalytics(project.id, Number(range), Date.now()) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [project?.id, range]
  );

  const logs = useMemo(
    () => (project ? generateRuntimeLogs(project.id, 400, Date.now()) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [project?.id]
  );

  const derived = useMemo(() => {
    if (!project || !analytics) return null;
    const rand = seededRandom(project.id.length * 31337);

    const edgeRequests = analytics.totals.pageViews * 3.4;
    const invocations = Math.floor(edgeRequests * 0.28);
    const errorRate = (logs.filter((l) => l.status >= 500).length / logs.length) * 100;
    const cacheHits = logs.filter((l) => l.cache === "HIT").length;
    const cacheRatio = (cacheHits / logs.length) * 100;

    const durations = logs.map((l) => l.durationMs).sort((a, b) => a - b);
    const p = (q: number) => durations[Math.floor(durations.length * q)] ?? 0;

    const byRegion = new Map<string, number>();
    for (const l of logs) byRegion.set(l.region, (byRegion.get(l.region) ?? 0) + 1);

    const byPath = new Map<string, number>();
    for (const l of logs) byPath.set(l.path, (byPath.get(l.path) ?? 0) + 1);

    const statusBuckets = [
      { label: "2xx", value: logs.filter((l) => l.status < 300).length },
      { label: "3xx", value: logs.filter((l) => l.status >= 300 && l.status < 400).length },
      { label: "4xx", value: logs.filter((l) => l.status >= 400 && l.status < 500).length },
      { label: "5xx", value: logs.filter((l) => l.status >= 500).length },
    ];

    return {
      edgeRequests,
      invocations,
      errorRate,
      cacheRatio,
      p50: p(0.5),
      p75: p(0.75),
      p95: p(0.95),
      p99: p(0.99),
      byRegion: [...byRegion.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([code, count]) => ({
          label: `${REGION_FLAGS[code]}  ${REGION_NAMES[code] ?? code}`,
          value: count,
          pct: (count / logs.length) * 100,
        })),
      byPath: [...byPath.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([path, count]) => ({
          label: path,
          value: count,
          pct: (count / logs.length) * 100,
        })),
      statusBuckets,
      transferGb: +(edgeRequests * 0.00004 * (1 + rand())).toFixed(2),
    };
  }, [project, analytics, logs]);

  if (!project) return <ProjectNotFound />;

  const series = analytics!.series.map((p) => ({
    label: new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    value: Math.floor(p.pageViews * 3.4),
  }));

  const durationSeries = analytics!.series.map((p, i) => ({
    label: new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    value: Math.floor(60 + ((i * 37) % 90) + (p.visitors % 40)),
  }));

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-1 text-gray-1000">Observability</h1>
          <p className="mt-1 text-sm text-gray-900">
            Requests, compute, caching, and errors for {project.name}
          </p>
        </div>
        <Select value={range} onChange={(e) => setRange(e.target.value)} className="w-auto min-w-[150px]">
          <option value="1">Last 24 hours</option>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
        </Select>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Edge Requests" value={formatNumber(derived!.edgeRequests)} hint="served from the CDN" />
        <StatTile label="Function Invocations" value={formatNumber(derived!.invocations)} hint="compute executions" />
        <StatTile
          label="Error Rate"
          value={`${derived!.errorRate.toFixed(2)}%`}
          hint="5xx responses"
        />
        <StatTile
          label="Cache Hit Ratio"
          value={`${derived!.cacheRatio.toFixed(1)}%`}
          hint="edge cache efficiency"
        />
      </div>

      <Card className="mb-6">
        <div className="px-5 pt-2">
          <Tabs
            active={tab}
            onChange={setTab}
            tabs={[
              { id: "overview", label: "Requests" },
              { id: "latency", label: "Latency" },
              { id: "status", label: "Status Codes" },
            ]}
          />
        </div>
        <div className="p-5">
          {tab === "overview" && (
            <AreaChart data={series} valueLabel="edge requests" height={260} />
          )}
          {tab === "latency" && (
            <>
              <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  ["p50", derived!.p50],
                  ["p75", derived!.p75],
                  ["p95", derived!.p95],
                  ["p99", derived!.p99],
                ].map(([label, value]) => (
                  <div key={label as string} className="rounded-lg border border-gray-400 p-4">
                    <p className="text-xs text-gray-700">{label as string}</p>
                    <p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-gray-1000">
                      {value as number}ms
                    </p>
                  </div>
                ))}
              </div>
              <AreaChart
                data={durationSeries}
                color="var(--ds-purple-700)"
                valueLabel="ms p75"
                height={220}
                formatValue={(n) => `${n}ms`}
              />
            </>
          )}
          {tab === "status" && (
            <BarChart data={derived!.statusBuckets} height={220} />
          )}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="border-b border-gray-400 px-5 py-3.5">
            <h2 className="text-sm font-medium text-gray-1000">Top Paths</h2>
          </div>
          <div className="p-5">
            <RankedList items={derived!.byPath} labelHeader="Path" valueHeader="Requests" />
          </div>
        </Card>

        <Card>
          <div className="border-b border-gray-400 px-5 py-3.5">
            <h2 className="text-sm font-medium text-gray-1000">Requests by Region</h2>
          </div>
          <div className="p-5">
            <RankedList items={derived!.byRegion} labelHeader="Region" valueHeader="Requests" />
          </div>
        </Card>
      </div>
    </div>
  );
}
