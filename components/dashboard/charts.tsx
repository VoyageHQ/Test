"use client";

import { useId, useMemo, useState } from "react";
import { cn, formatNumber } from "@/lib/utils";

/* ============================================================== Area chart */

export interface SeriesPoint {
  label: string;
  value: number;
  secondary?: number;
}

export function AreaChart({
  data,
  height = 220,
  color = "var(--ds-blue-700)",
  secondaryColor = "var(--ds-purple-700)",
  valueLabel = "Value",
  secondaryLabel,
  formatValue = formatNumber,
}: {
  data: SeriesPoint[];
  height?: number;
  color?: string;
  secondaryColor?: string;
  valueLabel?: string;
  secondaryLabel?: string;
  formatValue?: (n: number) => string;
}) {
  const gradientId = useId();
  const [hover, setHover] = useState<number | null>(null);

  const { max, points, secondaryPoints } = useMemo(() => {
    const values = data.flatMap((d) => [d.value, d.secondary ?? 0]);
    const maxValue = Math.max(...values, 1);
    const toPoints = (get: (d: SeriesPoint) => number) =>
      data.map((d, i) => ({
        x: data.length === 1 ? 50 : (i / (data.length - 1)) * 100,
        y: 100 - (get(d) / maxValue) * 92 - 4,
      }));
    return {
      max: maxValue,
      points: toPoints((d) => d.value),
      secondaryPoints: data.some((d) => d.secondary !== undefined)
        ? toPoints((d) => d.secondary ?? 0)
        : null,
    };
  }, [data]);

  const line = (pts: { x: number; y: number }[]) =>
    pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  const area = (pts: { x: number; y: number }[]) =>
    `${line(pts)} L 100 100 L 0 100 Z`;

  const active = hover !== null ? data[hover] : null;

  return (
    <div className="relative">
      {/* Y axis labels */}
      <div className="pointer-events-none absolute inset-y-0 left-0 flex flex-col justify-between py-1 text-[11px] text-gray-700">
        <span>{formatValue(max)}</span>
        <span>{formatValue(Math.round(max / 2))}</span>
        <span>0</span>
      </div>

      <div className="ml-10" style={{ height }}>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          onMouseLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Gridlines */}
          {[0, 25, 50, 75, 100].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="100"
              y2={y}
              stroke="var(--ds-gray-300)"
              strokeWidth="0.3"
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {secondaryPoints && (
            <path
              d={line(secondaryPoints)}
              fill="none"
              stroke={secondaryColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              opacity="0.75"
            />
          )}

          <path d={area(points)} fill={`url(#${gradientId})`} />
          <path
            d={line(points)}
            fill="none"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />

          {/* Hover targets */}
          {data.map((_, i) => (
            <rect
              key={i}
              x={(i / data.length) * 100}
              y="0"
              width={100 / data.length}
              height="100"
              fill="transparent"
              onMouseEnter={() => setHover(i)}
            />
          ))}

          {hover !== null && (
            <>
              <line
                x1={points[hover].x}
                y1="0"
                x2={points[hover].x}
                y2="100"
                stroke="var(--ds-gray-600)"
                strokeWidth="1"
                strokeDasharray="3 3"
                vectorEffect="non-scaling-stroke"
              />
              <circle
                cx={points[hover].x}
                cy={points[hover].y}
                r="3"
                fill={color}
                stroke="var(--ds-background-100)"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            </>
          )}
        </svg>
      </div>

      {/* X axis labels */}
      <div className="ml-10 mt-2 flex justify-between text-[11px] text-gray-700">
        <span>{data[0]?.label}</span>
        {data.length > 2 && <span>{data[Math.floor(data.length / 2)]?.label}</span>}
        <span>{data[data.length - 1]?.label}</span>
      </div>

      {/* Tooltip */}
      {active && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-lg border border-gray-400 bg-background-100 px-3 py-2 shadow-medium"
          style={{
            left: `calc(${points[hover!].x}% * 0.9 + 2.5rem)`,
            transform: points[hover!].x > 60 ? "translateX(-110%)" : "translateX(8px)",
          }}
        >
          <p className="text-[11px] text-gray-700">{active.label}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-1000">
            <span className="h-2 w-2 rounded-full" style={{ background: color }} />
            {formatValue(active.value)}{" "}
            <span className="text-xs text-gray-700">{valueLabel}</span>
          </p>
          {active.secondary !== undefined && secondaryLabel && (
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-gray-1000">
              <span className="h-2 w-2 rounded-full" style={{ background: secondaryColor }} />
              {formatValue(active.secondary)}{" "}
              <span className="text-xs text-gray-700">{secondaryLabel}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* =============================================================== Bar chart */

export function BarChart({
  data,
  height = 180,
  color = "var(--ds-blue-700)",
  formatValue = formatNumber,
}: {
  data: SeriesPoint[];
  height?: number;
  color?: string;
  formatValue?: (n: number) => string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div>
      <div className="flex items-end gap-[2px]" style={{ height }}>
        {data.map((d, i) => (
          <div
            key={i}
            className="group relative flex flex-1 items-end"
            style={{ height: "100%" }}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            <div
              className="w-full rounded-t-[2px] transition-opacity"
              style={{
                height: `${Math.max((d.value / max) * 100, 1.5)}%`,
                background: color,
                opacity: hover === null || hover === i ? 1 : 0.4,
              }}
            />
            {hover === i && (
              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-gray-400 bg-background-100 px-2.5 py-1.5 shadow-medium">
                <p className="text-[11px] text-gray-700">{d.label}</p>
                <p className="text-sm text-gray-1000">{formatValue(d.value)}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-gray-700">
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}

/* ============================================================ Ranked list */

export function RankedList({
  items,
  labelHeader,
  valueHeader = "Views",
  emptyLabel = "No data",
  renderLabel,
}: {
  items: { label: string; value: number; pct: number }[];
  labelHeader: string;
  valueHeader?: string;
  emptyLabel?: string;
  renderLabel?: (label: string) => React.ReactNode;
}) {
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <div>
      <div className="flex items-center justify-between border-b border-gray-400 pb-2 text-xs font-medium text-gray-700">
        <span>{labelHeader}</span>
        <span>{valueHeader}</span>
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-700">{emptyLabel}</p>
      ) : (
        <div className="flex flex-col">
          {items.map((item) => (
            <div key={item.label} className="relative flex items-center justify-between py-2">
              <div
                className="absolute inset-y-0.5 left-0 rounded bg-blue-200"
                style={{ width: `${(item.value / max) * 100}%` }}
              />
              <span className="relative z-10 truncate pl-2 pr-4 text-[13px] text-gray-1000">
                {renderLabel ? renderLabel(item.label) : item.label}
              </span>
              <span className="relative z-10 shrink-0 pr-2 text-[13px] tabular-nums text-gray-900">
                {formatNumber(item.value)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================== Stat tile */

export function StatTile({
  label,
  value,
  delta,
  hint,
  className,
}: {
  label: string;
  value: string;
  delta?: number;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border border-gray-400 bg-background-100 p-5", className)}>
      <p className="text-[13px] text-gray-900">{label}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <p className="text-[28px] font-semibold leading-none tracking-[-0.03em] text-gray-1000">
          {value}
        </p>
        {delta !== undefined && (
          <span
            className={cn(
              "text-xs font-medium",
              delta >= 0 ? "text-green-900" : "text-red-900"
            )}
          >
            {delta >= 0 ? "↑" : "↓"} {Math.abs(delta).toFixed(1)}%
          </span>
        )}
      </div>
      {hint && <p className="mt-1.5 text-xs text-gray-700">{hint}</p>}
    </div>
  );
}

/* ============================================================== Web vital */

export function VitalMeter({
  label,
  value,
  unit,
  good,
  poor,
}: {
  label: string;
  value: number;
  unit: string;
  good: number;
  poor: number;
}) {
  const status = value <= good ? "good" : value <= poor ? "needs-improvement" : "poor";
  const colors = {
    good: { bar: "bg-green-700", text: "text-green-900", label: "Good" },
    "needs-improvement": { bar: "bg-amber-700", text: "text-amber-900", label: "Needs improvement" },
    poor: { bar: "bg-red-800", text: "text-red-900", label: "Poor" },
  }[status];

  // Position on a scale where `poor` sits at 75% of the track.
  const pct = Math.min(100, (value / (poor * 1.33)) * 100);

  return (
    <div className="rounded-xl border border-gray-400 bg-background-100 p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] text-gray-900">{label}</p>
        <span className={cn("text-xs font-medium", colors.text)}>{colors.label}</span>
      </div>

      <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.03em] text-gray-1000">
        {value}
        <span className="ml-0.5 text-base font-normal text-gray-700">{unit}</span>
      </p>

      <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-gray-200">
        <div className={cn("h-full rounded-full transition-[width]", colors.bar)} style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] text-gray-700">
        <span>
          Good ≤ {good}
          {unit}
        </span>
        <span>
          Poor &gt; {poor}
          {unit}
        </span>
      </div>
    </div>
  );
}
