"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { generateAnalytics } from "@/lib/data/seed";
import { AreaChart, StatTile } from "@/components/dashboard/charts";
import { Badge, Button, Card, Note, Progress, Select, Switch, useToast } from "@/components/ui";
import { CreditCard } from "@/components/icons";
import { formatNumber, seededRandom } from "@/lib/utils";

interface Metric {
  key: string;
  label: string;
  unit: string;
  included: number;
  used: number;
  overageRate: string;
  docs: string;
}

export default function UsagePage() {
  const store = useStore();
  const { toast } = useToast();
  const [range, setRange] = useState("30");
  const [spendCap, setSpendCap] = useState(true);
  const [selected, setSelected] = useState("edge_requests");

  const plan = store.currentTeam.plan;

  const metrics = useMemo<Metric[]>(() => {
    const rand = seededRandom(store.currentTeam.id.length * 104729);
    const scale = plan === "hobby" ? 0.12 : plan === "enterprise" ? 6 : 1;

    return [
      {
        key: "edge_requests",
        label: "Edge Requests",
        unit: "requests",
        included: plan === "hobby" ? 1_000_000 : 10_000_000,
        used: Math.floor((2_100_000 + rand() * 8_400_000) * scale),
        overageRate: "$2.00 per 1M",
        docs: "/docs/cdn",
      },
      {
        key: "data_transfer",
        label: "Fast Data Transfer",
        unit: "GB",
        included: plan === "hobby" ? 100 : 1_000,
        used: Math.floor((180 + rand() * 720) * scale),
        overageRate: "$0.15 per GB",
        docs: "/docs/cdn",
      },
      {
        key: "function_duration",
        label: "Function Active CPU",
        unit: "CPU-hours",
        included: plan === "hobby" ? 4 : 40,
        used: +((3 + rand() * 34) * scale).toFixed(1),
        overageRate: "$0.128 per CPU-hour",
        docs: "/docs/fluid-compute",
      },
      {
        key: "function_invocations",
        label: "Function Invocations",
        unit: "invocations",
        included: plan === "hobby" ? 100_000 : 1_000_000,
        used: Math.floor((240_000 + rand() * 810_000) * scale),
        overageRate: "$0.60 per 1M",
        docs: "/docs/functions",
      },
      {
        key: "build_minutes",
        label: "Build Execution",
        unit: "minutes",
        included: plan === "hobby" ? 6_000 : 24_000,
        used: Math.floor((3_100 + rand() * 14_000) * scale),
        overageRate: "$0.008 per minute",
        docs: "/docs/builds/managing-builds",
      },
      {
        key: "image_optimization",
        label: "Image Optimization",
        unit: "source images",
        included: plan === "hobby" ? 1_000 : 10_000,
        used: Math.floor((1_800 + rand() * 6_400) * scale),
        overageRate: "$0.05 per 1K",
        docs: "/docs/image-optimization",
      },
      {
        key: "analytics_events",
        label: "Web Analytics Events",
        unit: "events",
        included: plan === "hobby" ? 2_500 : 25_000,
        used: Math.floor((8_400 + rand() * 22_000) * scale),
        overageRate: "$14 per 100K",
        docs: "/docs/analytics",
      },
      {
        key: "ai_gateway",
        label: "AI Gateway Spend",
        unit: "USD",
        included: plan === "hobby" ? 0 : 20,
        used: +(12 + rand() * 84).toFixed(2),
        overageRate: "pass-through + 0%",
        docs: "/docs/ai-gateway",
      },
    ];
  }, [store.currentTeam.id, plan]);

  const analytics = useMemo(
    () => generateAnalytics(store.currentTeam.id, Number(range), Date.now()),
    [store.currentTeam.id, range]
  );

  const overage = metrics.reduce((sum, m) => {
    if (m.used <= m.included) return sum;
    const excess = m.used - m.included;
    const rate = parseFloat(m.overageRate.replace(/[^0-9.]/g, "")) || 0;
    const per = m.overageRate.includes("1M") ? 1_000_000 : m.overageRate.includes("1K") ? 1_000 : m.overageRate.includes("100K") ? 100_000 : 1;
    return sum + (excess / per) * rate;
  }, 0);

  const seatCost = plan === "hobby" ? 0 : store.currentTeam.members.filter((m) => m.role !== "Viewer").length * 20;
  const total = seatCost + overage;

  const active = metrics.find((m) => m.key === selected)!;
  const series = analytics.series.map((p, i) => ({
    label: new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    value: Math.floor((active.used / analytics.series.length) * (0.65 + ((i * 13) % 70) / 100)),
  }));

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-1 text-gray-1000">Usage</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-gray-900">
            {store.currentTeam.name}
            <Badge variant={plan === "enterprise" ? "purple-subtle" : plan === "pro" ? "blue-subtle" : "gray-subtle"}>
              {plan === "hobby" ? "Hobby" : plan === "pro" ? "Pro" : "Enterprise"}
            </Badge>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={range} onChange={(e) => setRange(e.target.value)} className="w-auto min-w-[170px]">
            <option value="30">Current billing cycle</option>
            <option value="7">Last 7 days</option>
            <option value="90">Last 90 days</option>
          </Select>
          <Button href="/pricing" variant="secondary" prefix={<CreditCard size={14} />}>
            Manage Plan
          </Button>
        </div>
      </div>

      {/* Cost summary */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Seats" value={`$${seatCost.toFixed(2)}`} hint={`${store.currentTeam.members.length} members`} />
        <StatTile label="Additional Usage" value={`$${overage.toFixed(2)}`} hint="beyond included amounts" />
        <StatTile label="Projected Total" value={`$${total.toFixed(2)}`} hint="this billing cycle" />
        <StatTile
          label="Projects"
          value={String(store.teamProjects.length)}
          hint={plan === "hobby" ? "200 max" : "unlimited"}
        />
      </div>

      {/* Spend management */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="text-sm font-medium text-gray-1000">Spend Management</p>
            <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-gray-900">
              Receive alerts as you approach your monthly spend amount, and optionally pause
              projects when it is reached so you are never surprised by a bill.
            </p>
          </div>
          <Switch
            checked={spendCap}
            onCheckedChange={(v) => {
              setSpendCap(v);
              toast({ message: v ? "Spend management enabled" : "Spend management disabled" });
            }}
            label="Spend management"
          />
        </div>
        {spendCap && (
          <div className="border-t border-gray-400 px-5 py-4">
            <div className="mb-2 flex items-center justify-between text-[13px]">
              <span className="text-gray-900">
                ${total.toFixed(2)} of $500.00 monthly amount
              </span>
              <span className="text-gray-700">{((total / 500) * 100).toFixed(1)}%</span>
            </div>
            <Progress value={(total / 500) * 100} />
          </div>
        )}
      </Card>

      {/* Usage chart */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-400 px-5 py-3.5">
          <h2 className="text-sm font-medium text-gray-1000">{active.label} over time</h2>
          <Select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            selectSize="small"
            className="w-auto min-w-[200px]"
          >
            {metrics.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="p-5">
          <AreaChart data={series} valueLabel={active.unit} height={240} />
        </div>
      </Card>

      {/* Metric breakdown */}
      <Card>
        <div className="border-b border-gray-400 px-5 py-3.5">
          <h2 className="text-sm font-medium text-gray-1000">Resource usage</h2>
        </div>
        <div className="divide-y divide-gray-300">
          {metrics.map((m) => {
            const pct = m.included === 0 ? 100 : (m.used / m.included) * 100;
            const over = m.used > m.included;
            return (
              <div key={m.key} className="px-5 py-4">
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                  <Link href={m.docs} className="text-sm font-medium text-gray-1000 hover:underline">
                    {m.label}
                  </Link>
                  <span className="text-[13px] text-gray-900">
                    {m.unit === "USD"
                      ? `$${m.used.toFixed(2)}`
                      : `${formatNumber(m.used)} ${m.unit}`}
                    <span className="text-gray-700">
                      {" "}
                      / {m.included === 0 ? "—" : formatNumber(m.included)} included
                    </span>
                  </span>
                </div>
                <Progress value={Math.min(pct, 100)} className={over ? "[&>div]:bg-amber-700" : ""} />
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-700">
                  <span>{m.overageRate} beyond the included amount</span>
                  {over && (
                    <Badge variant="amber-subtle">
                      {formatNumber(m.used - m.included)} {m.unit} over
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Note type="info" className="mt-6">
        Cached responses count as edge requests and data transfer but do not invoke your functions.
        Improving your cache hit ratio is the most effective way to reduce usage.
      </Note>
    </div>
  );
}
