"use client";

import type { DeploymentState } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { Loader } from "@/components/icons";

export const STATE_META: Record<
  DeploymentState,
  { label: string; dot: string; text: string; bg: string }
> = {
  QUEUED: { label: "Queued", dot: "bg-gray-600", text: "text-gray-900", bg: "bg-gray-200" },
  INITIALIZING: { label: "Initializing", dot: "bg-amber-700", text: "text-amber-900", bg: "bg-amber-200" },
  BUILDING: { label: "Building", dot: "bg-amber-700", text: "text-amber-900", bg: "bg-amber-200" },
  UPLOADING: { label: "Uploading", dot: "bg-amber-700", text: "text-amber-900", bg: "bg-amber-200" },
  READY: { label: "Ready", dot: "bg-green-700", text: "text-green-900", bg: "bg-green-200" },
  ERROR: { label: "Error", dot: "bg-red-800", text: "text-red-900", bg: "bg-red-200" },
  CANCELED: { label: "Canceled", dot: "bg-gray-600", text: "text-gray-700", bg: "bg-gray-200" },
};

export const IN_PROGRESS: DeploymentState[] = ["QUEUED", "INITIALIZING", "BUILDING", "UPLOADING"];

export function isBuilding(state: DeploymentState) {
  return IN_PROGRESS.includes(state);
}

/** The pulsing dot Vercel shows next to a deployment's state. */
export function StatusDot({ state, size = 8 }: { state: DeploymentState; size?: number }) {
  const meta = STATE_META[state];
  const active = isBuilding(state);

  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      {active && (
        <span
          className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-70", meta.dot)}
        />
      )}
      <span className={cn("relative inline-flex rounded-full", meta.dot)} style={{ width: size, height: size }} />
    </span>
  );
}

export function StatusBadge({ state, showLabel = true }: { state: DeploymentState; showLabel?: boolean }) {
  const meta = STATE_META[state];
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium",
        meta.bg,
        meta.text
      )}
    >
      {isBuilding(state) ? <Loader size={11} /> : <StatusDot state={state} size={7} />}
      {showLabel && meta.label}
    </span>
  );
}
