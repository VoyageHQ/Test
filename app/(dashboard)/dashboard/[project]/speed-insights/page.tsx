"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { generateSpeedInsights } from "@/lib/data/seed";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { AreaChart, VitalMeter } from "@/components/dashboard/charts";
import { Button, Card, Note, Select, useToast } from "@/components/ui";
import { Gauge } from "@/components/icons";
import { cn } from "@/lib/utils";

const ROUTES = [
  { path: "/", lcp: 1.21, cls: 0.02, inp: 118, samples: 41_204 },
  { path: "/pricing", lcp: 1.44, cls: 0.04, inp: 142, samples: 18_902 },
  { path: "/products/[slug]", lcp: 2.18, cls: 0.11, inp: 264, samples: 14_338 },
  { path: "/blog/[slug]", lcp: 1.62, cls: 0.03, inp: 131, samples: 9_741 },
  { path: "/dashboard", lcp: 2.94, cls: 0.08, inp: 388, samples: 7_120 },
  { path: "/docs/[...slug]", lcp: 1.08, cls: 0.01, inp: 96, samples: 6_402 },
  { path: "/checkout", lcp: 3.41, cls: 0.19, inp: 512, samples: 3_284 },
];

export default function SpeedInsightsPage() {
  const project = useProjectParam();
  const store = useStore();
  const { toast } = useToast();
  const [range, setRange] = useState("30");
  const [device, setDevice] = useState("all");

  const data = useMemo(
    () => (project ? generateSpeedInsights(project.id, Number(range), Date.now()) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [project?.id, range]
  );

  if (!project) return <ProjectNotFound />;

  if (!project.settings.speedInsights) {
    return (
      <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
        <Card>
          <div className="flex flex-col items-center px-6 py-20 text-center">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-gray-400 bg-background-200 text-gray-1000">
              <Gauge size={22} />
            </div>
            <h1 className="text-heading-1 text-gray-1000">Speed Insights</h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-900">
              Real user Core Web Vitals, broken down by route and device, collected from actual
              visitors rather than synthetic tests.
            </p>
            <Button
              className="mt-7"
              onClick={() => {
                store.updateProjectSettings(project.id, { speedInsights: true });
                toast({ message: "Speed Insights enabled", type: "success" });
              }}
            >
              Enable Speed Insights
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const score = data!.score;
  const scoreColor =
    score >= 90 ? "text-green-900" : score >= 70 ? "text-amber-900" : "text-red-900";
  const ringColor = score >= 90 ? "#0f7b30" : score >= 70 ? "#f5a623" : "#e5484d";

  const history = data!.history.map((h) => ({
    label: new Date(h.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    value: h.score,
  }));

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-1 text-gray-1000">Speed Insights</h1>
          <p className="mt-1 text-sm text-gray-900">
            Real user performance data for {project.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={device} onChange={(e) => setDevice(e.target.value)} className="w-auto min-w-[130px]">
            <option value="all">All devices</option>
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
          </Select>
          <Select value={range} onChange={(e) => setRange(e.target.value)} className="w-auto min-w-[150px]">
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </Select>
        </div>
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Score ring */}
        <Card className="flex flex-col items-center justify-center p-8">
          <div className="relative h-36 w-36">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="var(--ds-gray-300)" strokeWidth="8" />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke={ringColor}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(score / 100) * 264} 264`}
                className="transition-[stroke-dasharray] duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={cn("text-4xl font-semibold tracking-[-0.04em]", scoreColor)}>
                {score}
              </span>
              <span className="text-xs text-gray-700">Real Experience</span>
            </div>
          </div>
          <p className="mt-5 text-center text-xs leading-relaxed text-gray-900">
            Calculated from Core Web Vitals collected from real visitors over the selected period.
          </p>
        </Card>

        {/* Score history */}
        <Card>
          <div className="border-b border-gray-400 px-5 py-3.5">
            <h2 className="text-sm font-medium text-gray-1000">Score over time</h2>
          </div>
          <div className="p-5">
            <AreaChart
              data={history}
              color="var(--ds-green-700)"
              valueLabel="score"
              height={186}
              formatValue={(n) => String(n)}
            />
          </div>
        </Card>
      </div>

      {/* Core Web Vitals */}
      <h2 className="mb-4 text-heading-2 text-gray-1000">Core Web Vitals</h2>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data!.metrics.map((m) => (
          <VitalMeter
            key={m.key}
            label={`${m.label} (${m.key.toUpperCase()})`}
            value={m.value}
            unit={m.unit}
            good={m.good}
            poor={m.poor}
          />
        ))}
      </div>

      {/* Route table */}
      <Card>
        <div className="border-b border-gray-400 px-5 py-3.5">
          <h2 className="text-sm font-medium text-gray-1000">Performance by route</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-gray-400 text-xs text-gray-700">
                <th className="px-5 py-2.5 text-left font-medium">Route</th>
                <th className="px-5 py-2.5 text-right font-medium">LCP</th>
                <th className="px-5 py-2.5 text-right font-medium">CLS</th>
                <th className="px-5 py-2.5 text-right font-medium">INP</th>
                <th className="px-5 py-2.5 text-right font-medium">Samples</th>
              </tr>
            </thead>
            <tbody>
              {ROUTES.map((r) => (
                <tr key={r.path} className="border-b border-gray-300 last:border-0 hover:bg-background-200">
                  <td className="px-5 py-3 font-mono text-[13px] text-gray-1000">{r.path}</td>
                  <Cell value={`${r.lcp}s`} status={r.lcp <= 2.5 ? "good" : r.lcp <= 4 ? "warn" : "bad"} />
                  <Cell value={String(r.cls)} status={r.cls <= 0.1 ? "good" : r.cls <= 0.25 ? "warn" : "bad"} />
                  <Cell value={`${r.inp}ms`} status={r.inp <= 200 ? "good" : r.inp <= 500 ? "warn" : "bad"} />
                  <td className="px-5 py-3 text-right tabular-nums text-gray-900">
                    {r.samples.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Note type="info" className="mt-6">
        Add <code className="font-mono">{`<SpeedInsights />`}</code> from{" "}
        <code className="font-mono">@vercel/speed-insights</code> to your root layout to start
        collecting data in a real project.
      </Note>
    </div>
  );
}

function Cell({ value, status }: { value: string; status: "good" | "warn" | "bad" }) {
  return (
    <td
      className={cn(
        "px-5 py-3 text-right tabular-nums",
        status === "good" && "text-green-900",
        status === "warn" && "text-amber-900",
        status === "bad" && "text-red-900"
      )}
    >
      {value}
    </td>
  );
}
