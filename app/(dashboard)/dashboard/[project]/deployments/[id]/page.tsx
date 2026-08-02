"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { REGION_FLAGS, REGION_NAMES } from "@/lib/data/frameworks";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { StatusBadge, isBuilding } from "@/components/dashboard/status";
import {
  Badge, Button, Card, CopyButton, EmptyState, Input, Menu, MenuDivider, MenuItem,
  Note, Switch, useToast,
} from "@/components/ui";
import {
  ArrowLeft, Box, ChevronDown, Download, ExternalLink, GitBranch, GitCommit,
  MoreHorizontal, Refresh, Search, Undo, Cross,
} from "@/components/icons";
import { cn, formatBytes, formatDuration, formatDateTime, timeAgo } from "@/lib/utils";
import type { LogLine } from "@/lib/data/types";

export default function DeploymentDetailPage() {
  const project = useProjectParam();
  const params = useParams<{ id: string }>();
  const store = useStore();
  const router = useRouter();
  const { toast } = useToast();

  const deployment = store.getDeployment(params.id);

  const [autoScroll, setAutoScroll] = useState(true);
  const [showTimestamps, setShowTimestamps] = useState(true);
  const [logQuery, setLogQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  const logs: LogLine[] = useMemo(
    () => (deployment ? store.deploymentLogs(deployment) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deployment?.id, deployment?.logs.length, deployment?.state]
  );

  const visibleLogs = useMemo(() => {
    const q = logQuery.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter((l) => l.text.toLowerCase().includes(q));
  }, [logs, logQuery]);

  const building = deployment ? isBuilding(deployment.state) : false;

  // Follow the tail while a build is streaming.
  useEffect(() => {
    if (autoScroll && building && logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [visibleLogs.length, autoScroll, building]);

  if (!project) return <ProjectNotFound />;

  if (!deployment) {
    return (
      <div className="mx-auto w-full max-w-[1400px] px-4 py-16 sm:px-6">
        <EmptyState
          icon={<Box size={30} />}
          title="Deployment not found"
          description="It may have been deleted, or the demo data was reset."
          action={
            <Button href={`/dashboard/${project.name}/deployments`} variant="secondary">
              All Deployments
            </Button>
          }
        />
      </div>
    );
  }

  const downloadLogs = () => {
    const text = logs.map((l) => `${new Date(l.ts).toISOString()}  ${l.text}`).join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${deployment.id}.log`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ message: "Build logs downloaded" });
  };

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <Link
        href={`/dashboard/${project.name}/deployments`}
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-gray-900 hover:text-gray-1000"
      >
        <ArrowLeft size={14} /> All Deployments
      </Link>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate font-mono text-heading-1 text-gray-1000">{deployment.url}</h1>
            <CopyButton value={`https://${deployment.url}`} label="deployment URL" />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge state={deployment.state} />
            <Badge variant={deployment.target === "production" ? "blue-subtle" : "gray-subtle"}>
              {deployment.target === "production" ? "Production" : "Preview"}
            </Badge>
            {deployment.current && <Badge variant="green-subtle">Current</Badge>}
            <span className="text-xs text-gray-700" title={formatDateTime(deployment.createdAt)}>
              {timeAgo(deployment.createdAt)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {building ? (
            <Button
              variant="error"
              onClick={() => {
                store.cancelDeployment(deployment.id);
                toast({ message: "Build canceled" });
              }}
            >
              Cancel Build
            </Button>
          ) : (
            <Button
              variant="secondary"
              prefix={<Refresh size={14} />}
              onClick={() => {
                const d = store.createDeployment(project.id, {
                  target: deployment.target,
                  branch: deployment.branch,
                  commitMessage: deployment.commitMessage,
                  source: "redeploy",
                });
                router.push(`/dashboard/${project.name}/deployments/${d.id}`);
              }}
            >
              Redeploy
            </Button>
          )}

          {deployment.state === "READY" && (
            <Button href={`https://${deployment.url}`} external suffix={<ExternalLink size={13} />}>
              Visit
            </Button>
          )}

          <Menu
            align="end"
            trigger={
              <button
                className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-400 text-gray-900 transition-colors hover:bg-gray-100"
                aria-label="Deployment actions"
              >
                <MoreHorizontal size={15} />
              </button>
            }
          >
            <>
              <MenuItem icon={<Download size={15} />} onClick={downloadLogs}>
                Download Build Logs
              </MenuItem>
              {deployment.state === "READY" && !deployment.current && (
                <MenuItem
                  icon={<Undo size={15} />}
                  onClick={() => {
                    store.rollbackTo(deployment.id);
                    toast({ message: "Promoted to Production", type: "success" });
                  }}
                >
                  Promote to Production
                </MenuItem>
              )}
              <MenuDivider />
              <MenuItem href={`/dashboard/${project.name}/logs`}>Runtime Logs</MenuItem>
              <MenuItem href={`/dashboard/${project.name}/settings`}>Project Settings</MenuItem>
              {!deployment.current && (
                <>
                  <MenuDivider />
                  <MenuItem
                    danger
                    onClick={() => {
                      store.deleteDeployment(deployment.id);
                      router.push(`/dashboard/${project.name}/deployments`);
                    }}
                  >
                    Delete Deployment
                  </MenuItem>
                </>
              )}
            </>
          </Menu>
        </div>
      </div>

      {deployment.state === "ERROR" && (
        <Note type="error" title="Build failed" className="mb-6">
          {deployment.errorMessage ?? 'Command "npm run build" exited with 1'} — check the build
          logs below for the failing step.
        </Note>
      )}

      {deployment.warnings.length > 0 && (
        <Note type="warning" title="Build warnings" className="mb-6">
          <ul className="list-disc pl-4">
            {deployment.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </Note>
      )}

      {/* Summary */}
      <Card className="mb-6">
        <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <Meta label="Status">
            <StatusBadge state={deployment.state} />
          </Meta>
          <Meta label="Environment">
            <span className="text-[13px] capitalize text-gray-1000">{deployment.target}</span>
          </Meta>
          <Meta label="Duration">
            <span className="text-[13px] text-gray-1000">
              {building ? "In progress…" : formatDuration(deployment.buildDurationMs)}
            </span>
          </Meta>
          <Meta label="Output Size">
            <span className="text-[13px] text-gray-1000">
              {deployment.state === "READY" ? formatBytes(deployment.outputSizeBytes) : "—"}
            </span>
          </Meta>
          <Meta label="Source">
            <div className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-[13px] text-gray-1000">
                <GitBranch size={12} className="text-gray-700" />
                {deployment.branch}
              </span>
              <span className="flex items-center gap-1.5 truncate text-xs text-gray-700">
                <GitCommit size={12} />
                <span className="font-mono">{deployment.commitSha.slice(0, 7)}</span>
                <span className="truncate">{deployment.commitMessage}</span>
              </span>
            </div>
          </Meta>
          <Meta label="Created By">
            <span className="text-[13px] text-gray-1000">{deployment.authorName}</span>
          </Meta>
          <Meta label="Build Region">
            <span className="text-[13px] text-gray-1000">
              {REGION_FLAGS[deployment.region]} {REGION_NAMES[deployment.region]}
            </span>
          </Meta>
          <Meta label="Deployment ID">
            <div className="flex items-center gap-1">
              <span className="truncate font-mono text-[13px] text-gray-1000">{deployment.id}</span>
              <CopyButton value={deployment.id} label="deployment ID" />
            </div>
          </Meta>
        </div>

        {deployment.aliases.length > 0 && (
          <div className="border-t border-gray-400 px-5 py-4">
            <p className="mb-2 text-xs text-gray-700">Domains</p>
            <div className="flex flex-wrap gap-2">
              {deployment.aliases.map((a) => (
                <a
                  key={a}
                  href={`https://${a}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-gray-400 px-2.5 py-1 text-xs text-gray-1000 transition-colors hover:border-gray-500"
                >
                  {a}
                  <ExternalLink size={11} className="text-gray-700" />
                </a>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Build logs */}
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-400 px-5 py-3">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="flex items-center gap-2 text-sm font-medium text-gray-1000"
          >
            <ChevronDown
              size={14}
              className={cn("text-gray-700 transition-transform", collapsed && "-rotate-90")}
            />
            Build Logs
          </button>

          <span className="text-xs text-gray-700">
            {visibleLogs.length} line{visibleLogs.length === 1 ? "" : "s"}
          </span>

          <div className="ml-auto flex flex-wrap items-center gap-3">
            <div className="w-44">
              <Input
                placeholder="Search logs…"
                value={logQuery}
                onChange={(e) => setLogQuery(e.target.value)}
                prefix={<Search size={13} />}
                inputSize="small"
                suffix={
                  logQuery ? (
                    <button onClick={() => setLogQuery("")} aria-label="Clear">
                      <Cross size={12} />
                    </button>
                  ) : undefined
                }
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-gray-900">
              <Switch checked={showTimestamps} onCheckedChange={setShowTimestamps} label="Timestamps" />
              Timestamps
            </label>

            {building && (
              <label className="flex items-center gap-2 text-xs text-gray-900">
                <Switch checked={autoScroll} onCheckedChange={setAutoScroll} label="Follow logs" />
                Follow
              </label>
            )}

            <button
              onClick={downloadLogs}
              className="rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
              aria-label="Download logs"
            >
              <Download size={14} />
            </button>
          </div>
        </div>

        {!collapsed && (
          <div
            ref={logRef}
            className="max-h-[520px] overflow-y-auto bg-background-200 px-5 py-4 font-mono text-[12.5px] leading-[1.7]"
          >
            {visibleLogs.length === 0 ? (
              <p className="py-10 text-center text-gray-700">
                {logQuery ? `No log lines match "${logQuery}"` : "Waiting for build to start…"}
              </p>
            ) : (
              visibleLogs.map((line) => (
                <div key={line.id} className="flex gap-4 hover:bg-gray-200/40">
                  {showTimestamps && (
                    <span className="shrink-0 select-none tabular-nums text-gray-600">
                      {new Date(line.ts).toLocaleTimeString("en-US", { hour12: false })}
                    </span>
                  )}
                  <span
                    className={cn(
                      "whitespace-pre-wrap break-all",
                      line.level === "error" && "text-red-900",
                      line.level === "warn" && "text-amber-900",
                      line.level === "success" && "text-green-900",
                      line.level === "dim" && "text-gray-700",
                      line.level === "info" && "text-gray-1000"
                    )}
                  >
                    {line.text || " "}
                  </span>
                </div>
              ))
            )}

            {building && (
              <div className="mt-2 flex items-center gap-2 text-gray-700">
                <span className="inline-block h-3.5 w-1.5 animate-pulse bg-gray-700" />
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-xs text-gray-700">{label}</p>
      {children}
    </div>
  );
}
