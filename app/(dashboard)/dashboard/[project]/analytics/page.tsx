"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { generateAnalytics } from "@/lib/data/seed";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { AreaChart, RankedList, StatTile } from "@/components/dashboard/charts";
import { Button, Card, Note, Select, Tabs, useToast } from "@/components/ui";
import { BarChart as BarIcon, Download } from "@/components/icons";
import { formatNumber } from "@/lib/utils";

const RANGES = [
  { value: "7", label: "Last 7 days" },
  { value: "14", label: "Last 14 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];

export default function AnalyticsPage() {
  const project = useProjectParam();
  const store = useStore();
  const { toast } = useToast();
  const [range, setRange] = useState("30");
  const [breakdown, setBreakdown] = useState("pages");

  const data = useMemo(
    () => (project ? generateAnalytics(project.id, Number(range), Date.now()) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [project?.id, range]
  );

  if (!project) return <ProjectNotFound />;

  if (!project.settings.webAnalytics) {
    return (
      <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
        <Card>
          <div className="flex flex-col items-center px-6 py-20 text-center">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-gray-400 bg-background-200 text-gray-1000">
              <BarIcon size={22} />
            </div>
            <h1 className="text-heading-1 text-gray-1000">Web Analytics</h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-900">
              Privacy-friendly, cookie-free analytics attributed to the deployment that served each
              request. Enable it to start collecting page views for {project.name}.
            </p>
            <Button
              className="mt-7"
              onClick={() => {
                store.updateProjectSettings(project.id, { webAnalytics: true });
                toast({ message: "Web Analytics enabled", type: "success" });
              }}
            >
              Enable Web Analytics
            </Button>
            <p className="mt-4 text-xs text-gray-700">
              Included on all plans. Hobby retains 1 month of data.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  const series = data!.series.map((p) => ({
    label: new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    value: p.visitors,
    secondary: p.pageViews,
  }));

  const half = Math.floor(series.length / 2);
  const firstHalf = series.slice(0, half).reduce((s, p) => s + p.value, 0);
  const secondHalf = series.slice(half).reduce((s, p) => s + p.value, 0);
  const delta = firstHalf ? ((secondHalf - firstHalf) / firstHalf) * 100 : 0;

  const breakdowns: Record<string, { label: string; value: number; pct: number }[]> = {
    pages: data!.topPages.map((p) => ({ label: p.path, value: p.views, pct: p.pct })),
    referrers: data!.referrers.map((r) => ({ label: r.source, value: r.views, pct: r.pct })),
    countries: data!.countries.map((c) => ({
      label: `${c.flag}  ${c.name}`,
      value: c.views,
      pct: c.pct,
    })),
    devices: data!.devices.map((d) => ({ label: d.name, value: d.views, pct: d.pct })),
    browsers: data!.browsers.map((b) => ({ label: b.name, value: b.views, pct: b.pct })),
    os: data!.os.map((o) => ({ label: o.name, value: o.views, pct: o.pct })),
  };

  const exportCsv = () => {
    const rows = [
      "date,visitors,page_views",
      ...data!.series.map((p) => `${p.date},${p.visitors},${p.pageViews}`),
    ].join("\n");
    const blob = new Blob([rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.name}-analytics-${range}d.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ message: "Analytics exported as CSV" });
  };

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-1 text-gray-1000">Web Analytics</h1>
          <p className="mt-1 text-sm text-gray-900">
            Cookie-free traffic insights for {project.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={range} onChange={(e) => setRange(e.target.value)} className="w-auto min-w-[150px]">
            {RANGES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </Select>
          <Button variant="secondary" prefix={<Download size={14} />} onClick={exportCsv}>
            Export
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Visitors"
          value={formatNumber(data!.totals.visitors)}
          delta={delta}
          hint={`over the last ${range} days`}
        />
        <StatTile
          label="Page Views"
          value={formatNumber(data!.totals.pageViews)}
          hint={`${(data!.totals.pageViews / data!.totals.visitors).toFixed(1)} per visitor`}
        />
        <StatTile
          label="Bounce Rate"
          value={`${data!.totals.bounceRate}%`}
          hint="single-page sessions"
        />
        <StatTile
          label="Avg. Session"
          value={`${Math.floor(data!.totals.avgDuration / 60)}m ${data!.totals.avgDuration % 60}s`}
          hint="time on site"
        />
      </div>

      {/* Chart */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-400 px-5 py-3.5">
          <h2 className="text-sm font-medium text-gray-1000">Traffic</h2>
          <div className="flex items-center gap-4 text-xs text-gray-900">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-700" /> Visitors
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-purple-700" /> Page Views
            </span>
          </div>
        </div>
        <div className="p-5">
          <AreaChart data={series} valueLabel="visitors" secondaryLabel="page views" height={260} />
        </div>
      </Card>

      {/* Breakdowns */}
      <Card>
        <div className="px-5 pt-2">
          <Tabs
            active={breakdown}
            onChange={setBreakdown}
            tabs={[
              { id: "pages", label: "Pages" },
              { id: "referrers", label: "Referrers" },
              { id: "countries", label: "Countries" },
              { id: "devices", label: "Devices" },
              { id: "browsers", label: "Browsers" },
              { id: "os", label: "Operating Systems" },
            ]}
          />
        </div>
        <div className="p-5">
          <RankedList
            items={breakdowns[breakdown]}
            labelHeader={
              breakdown === "pages"
                ? "Path"
                : breakdown === "referrers"
                  ? "Source"
                  : breakdown === "countries"
                    ? "Country"
                    : "Name"
            }
          />
        </div>
      </Card>

      <Note type="info" className="mt-6">
        Analytics in this replica are generated deterministically from the project ID, so the same
        project always shows the same shape.
      </Note>
    </div>
  );
}
