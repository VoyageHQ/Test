"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import type { Deployment, DeploymentState } from "@/lib/data/types";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { StatusBadge, isBuilding } from "@/components/dashboard/status";
import {
  Badge, Button, EmptyState, Input, Menu, MenuDivider, MenuItem, Select, useToast,
} from "@/components/ui";
import {
  Box, Cross, ExternalLink, GitBranch, GitCommit, MoreHorizontal, Refresh, Search, Trash, Undo,
} from "@/components/icons";
import { cn, formatDuration, timeAgo } from "@/lib/utils";

const STATE_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All Status" },
  { value: "READY", label: "Ready" },
  { value: "BUILDING", label: "Building" },
  { value: "ERROR", label: "Error" },
  { value: "CANCELED", label: "Canceled" },
];

export default function DeploymentsPage() {
  const project = useProjectParam();
  const store = useStore();
  const router = useRouter();
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [env, setEnv] = useState("all");
  const [state, setState] = useState("all");
  const [branch, setBranch] = useState("all");

  const all = useMemo(
    () => (project ? store.projectDeployments(project.id) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [project?.id, store.deployments]
  );

  const branches = useMemo(
    () => Array.from(new Set(all.map((d) => d.branch))),
    [all]
  );

  const filtered = useMemo(
    () =>
      all.filter((d) => {
        const q = query.trim().toLowerCase();
        if (
          q &&
          !`${d.url} ${d.commitMessage} ${d.commitSha} ${d.branch} ${d.authorName}`
            .toLowerCase()
            .includes(q)
        )
          return false;
        if (env !== "all" && d.target !== env) return false;
        if (state !== "all") {
          if (state === "BUILDING" ? !isBuilding(d.state) : d.state !== (state as DeploymentState))
            return false;
        }
        if (branch !== "all" && d.branch !== branch) return false;
        return true;
      }),
    [all, query, env, state, branch]
  );

  if (!project) return <ProjectNotFound />;

  const activeFilters = [env !== "all", state !== "all", branch !== "all", !!query].filter(Boolean).length;

  const redeploy = (source: Deployment) => {
    const d = store.createDeployment(project.id, {
      target: source.target,
      branch: source.branch,
      commitMessage: source.commitMessage,
      source: "redeploy",
    });
    toast({ message: "Redeploying" });
    router.push(`/dashboard/${project.name}/deployments/${d.id}`);
  };

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-1 text-gray-1000">Deployments</h1>
          <p className="mt-1 text-sm text-gray-900">
            {all.length} deployment{all.length === 1 ? "" : "s"} for {project.name}
          </p>
        </div>
        <Button
          prefix={<Refresh size={14} />}
          onClick={() => {
            const d = store.createDeployment(project.id, {
              target: "production",
              commitMessage: "Manual deployment from the dashboard",
            });
            router.push(`/dashboard/${project.name}/deployments/${d.id}`);
          }}
        >
          Create Deployment
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="min-w-[220px] flex-1">
          <Input
            placeholder="Search deployments…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            prefix={<Search size={15} />}
            suffix={
              query ? (
                <button onClick={() => setQuery("")} aria-label="Clear">
                  <Cross size={13} />
                </button>
              ) : undefined
            }
          />
        </div>

        <Select value={env} onChange={(e) => setEnv(e.target.value)} className="w-auto min-w-[150px]">
          <option value="all">All Environments</option>
          <option value="production">Production</option>
          <option value="preview">Preview</option>
        </Select>

        <Select value={state} onChange={(e) => setState(e.target.value)} className="w-auto min-w-[140px]">
          {STATE_FILTERS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>

        <Select value={branch} onChange={(e) => setBranch(e.target.value)} className="w-auto min-w-[160px]">
          <option value="all">All Branches</option>
          {branches.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </Select>

        {activeFilters > 0 && (
          <Button
            variant="tertiary"
            size="small"
            onClick={() => {
              setQuery("");
              setEnv("all");
              setState("all");
              setBranch("all");
            }}
          >
            Clear filters
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Box size={30} />}
          title="No deployments match these filters"
          description="Adjust your filters or create a new deployment."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-400 bg-background-100">
          {/* Header row */}
          <div className="hidden items-center gap-4 border-b border-gray-400 bg-background-200 px-5 py-2.5 text-xs font-medium text-gray-700 lg:flex">
            <span className="flex-[2]">Deployment</span>
            <span className="w-28">Status</span>
            <span className="flex-[2]">Source</span>
            <span className="w-32 text-right">Created</span>
            <span className="w-8" />
          </div>

          {filtered.map((d, i) => (
            <div
              key={d.id}
              className={cn(
                "flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-background-200 lg:flex-row lg:items-center lg:gap-4",
                i > 0 && "border-t border-gray-300"
              )}
            >
              {/* Deployment */}
              <div className="min-w-0 lg:flex-[2]">
                <Link
                  href={`/dashboard/${project.name}/deployments/${d.id}`}
                  className="block truncate font-mono text-[13px] text-gray-1000 hover:underline"
                >
                  {d.url}
                </Link>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant={d.target === "production" ? "blue-subtle" : "gray-subtle"}>
                    {d.target === "production" ? "Production" : "Preview"}
                  </Badge>
                  {d.current && <Badge variant="green-subtle">Current</Badge>}
                </div>
              </div>

              {/* Status */}
              <div className="lg:w-28">
                <StatusBadge state={d.state} />
                {d.state === "READY" && (
                  <p className="mt-1 text-xs text-gray-700">{formatDuration(d.buildDurationMs)}</p>
                )}
              </div>

              {/* Source */}
              <div className="min-w-0 lg:flex-[2]">
                <p className="flex items-center gap-1.5 truncate text-[13px] text-gray-1000">
                  <GitBranch size={12} className="shrink-0 text-gray-700" />
                  {d.branch}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-gray-700">
                  <GitCommit size={12} className="shrink-0" />
                  <span className="font-mono">{d.commitSha.slice(0, 7)}</span>
                  <span className="truncate">{d.commitMessage}</span>
                </p>
              </div>

              {/* Created */}
              <div className="lg:w-32 lg:text-right">
                <p className="text-[13px] text-gray-1000">{timeAgo(d.createdAt)}</p>
                <p className="mt-0.5 truncate text-xs text-gray-700">by {d.authorUsername}</p>
              </div>

              {/* Actions */}
              <Menu
                align="end"
                className="lg:w-8"
                trigger={
                  <button
                    className="rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
                    aria-label="Deployment actions"
                  >
                    <MoreHorizontal size={15} />
                  </button>
                }
              >
                <>
                  <MenuItem href={`/dashboard/${project.name}/deployments/${d.id}`}>
                    Inspect Deployment
                  </MenuItem>
                  <MenuItem href={`https://${d.url}`} external icon={<ExternalLink size={15} />}>
                    Visit
                  </MenuItem>
                  <MenuDivider />
                  <MenuItem icon={<Refresh size={15} />} onClick={() => redeploy(d)}>
                    Redeploy
                  </MenuItem>
                  {d.state === "READY" && !d.current && (
                    <MenuItem
                      icon={<Undo size={15} />}
                      onClick={() => {
                        store.rollbackTo(d.id);
                        toast({ message: "Promoted to Production", type: "success" });
                      }}
                    >
                      Promote to Production
                    </MenuItem>
                  )}
                  {isBuilding(d.state) && (
                    <MenuItem
                      danger
                      onClick={() => {
                        store.cancelDeployment(d.id);
                        toast({ message: "Deployment canceled" });
                      }}
                    >
                      Cancel Build
                    </MenuItem>
                  )}
                  {!d.current && (
                    <>
                      <MenuDivider />
                      <MenuItem
                        danger
                        icon={<Trash size={15} />}
                        onClick={() => {
                          store.deleteDeployment(d.id);
                          toast({ message: "Deployment deleted" });
                        }}
                      >
                        Delete
                      </MenuItem>
                    </>
                  )}
                </>
              </Menu>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
