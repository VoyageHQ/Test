"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { FRAMEWORKS, REGION_FLAGS, REGION_NAMES } from "@/lib/data/frameworks";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { StatusBadge, isBuilding } from "@/components/dashboard/status";
import {
  Badge, Button, Card, CopyButton, Menu, MenuDivider, MenuItem, Modal, useToast,
} from "@/components/ui";
import {
  BitbucketIcon, ExternalLink, GitBranch, GitCommit, GitHubIcon, GitLabIcon,
  MoreHorizontal, Refresh, Terminal, Undo,
} from "@/components/icons";
import { cn, formatBytes, formatDuration, formatDateTime, timeAgo } from "@/lib/utils";

export default function ProjectOverviewPage() {
  const project = useProjectParam();
  const store = useStore();
  const router = useRouter();
  const { toast } = useToast();
  const [rollbackTarget, setRollbackTarget] = useState<string | null>(null);

  if (!project) return <ProjectNotFound />;

  const deployments = store.projectDeployments(project.id);
  const current = deployments.find((d) => d.current) ?? deployments.find((d) => d.state === "READY");
  const building = deployments.find((d) => isBuilding(d.state));
  const previews = deployments.filter((d) => d.target === "preview").slice(0, 5);
  const meta = FRAMEWORKS[project.framework];
  const primary = project.domains.find((d) => d.isPrimary) ?? project.domains[0];

  const GitProviderIcon =
    project.gitProvider === "gitlab"
      ? GitLabIcon
      : project.gitProvider === "bitbucket"
        ? BitbucketIcon
        : GitHubIcon;

  const redeploy = () => {
    const d = store.createDeployment(project.id, {
      target: "production",
      commitMessage: current?.commitMessage ?? "Redeploy",
      source: "redeploy",
    });
    toast({ message: "Redeploying to Production" });
    router.push(`/dashboard/${project.name}/deployments/${d.id}`);
  };

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white"
            style={{ background: meta.color === "#000000" ? "var(--ds-gray-1000)" : meta.color }}
          >
            <span className={cn(meta.color === "#000000" && "text-background-100")}>{meta.glyph}</span>
          </span>
          <div>
            <h1 className="text-heading-1 text-gray-1000">{project.name}</h1>
            <p className="text-sm text-gray-900">{meta.name}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button href={`/dashboard/${project.name}/logs`} variant="secondary" size="medium" prefix={<Terminal size={14} />}>
            Logs
          </Button>
          <Button variant="secondary" size="medium" prefix={<Refresh size={14} />} onClick={redeploy}>
            Redeploy
          </Button>
          {primary && (
            <Button
              href={`https://${primary.name}`}
              external
              size="medium"
              suffix={<ExternalLink size={13} />}
            >
              Visit
            </Button>
          )}
        </div>
      </div>

      {building && (
        <Link
          href={`/dashboard/${project.name}/deployments/${building.id}`}
          className="mb-6 flex items-center gap-3 rounded-xl border border-amber-400 bg-amber-100 px-5 py-3.5 text-sm text-amber-900 transition-opacity hover:opacity-90"
        >
          <StatusBadge state={building.state} />
          <span className="truncate">
            A deployment from <span className="font-medium">{building.branch}</span> is in progress
          </span>
          <span className="ml-auto shrink-0 text-xs">View build logs →</span>
        </Link>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Production deployment card */}
        <Card>
          <div className="flex items-center justify-between gap-4 border-b border-gray-400 px-5 py-3.5">
            <h2 className="text-sm font-medium text-gray-1000">Production Deployment</h2>
            <Menu
              align="end"
              trigger={
                <button className="rounded p-1.5 text-gray-700 hover:bg-gray-200 hover:text-gray-1000" aria-label="Actions">
                  <MoreHorizontal size={15} />
                </button>
              }
            >
              <>
                <MenuItem href={`/dashboard/${project.name}/deployments`}>All Deployments</MenuItem>
                <MenuItem onClick={redeploy} icon={<Refresh size={15} />}>
                  Redeploy
                </MenuItem>
                <MenuItem
                  icon={<Undo size={15} />}
                  onClick={() => {
                    const previous = deployments.find(
                      (d) => d.target === "production" && d.state === "READY" && !d.current
                    );
                    if (previous) setRollbackTarget(previous.id);
                    else toast({ message: "No earlier production deployment to roll back to", type: "error" });
                  }}
                >
                  Instant Rollback
                </MenuItem>
                <MenuDivider />
                <MenuItem href={`/dashboard/${project.name}/settings`}>Project Settings</MenuItem>
              </>
            </Menu>
          </div>

          {current ? (
            <>
              {/* Deployment preview */}
              <div className="relative aspect-[16/9] border-b border-gray-400 bg-background-200">
                <BrowserPreview domain={primary?.name ?? current.url} projectName={project.name} accent={meta.color} />
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-2">
                <Field label="Deployment">
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/dashboard/${project.name}/deployments/${current.id}`}
                      className="truncate font-mono text-[13px] text-gray-1000 hover:underline"
                    >
                      {current.url}
                    </Link>
                    <CopyButton value={`https://${current.url}`} label="deployment URL" />
                  </div>
                </Field>

                <Field label="Domains">
                  {project.domains.length ? (
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`https://${primary!.name}`}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate text-[13px] text-blue-900 hover:underline"
                      >
                        {primary!.name}
                      </a>
                      {project.domains.length > 1 && (
                        <Badge variant="gray-subtle">+{project.domains.length - 1}</Badge>
                      )}
                    </div>
                  ) : (
                    <span className="text-[13px] text-gray-700">None assigned</span>
                  )}
                </Field>

                <Field label="Status">
                  <StatusBadge state={current.state} />
                </Field>

                <Field label="Created">
                  <span className="text-[13px] text-gray-1000" title={formatDateTime(current.createdAt)}>
                    {timeAgo(current.createdAt)} by {current.authorUsername}
                  </span>
                </Field>

                <Field label="Source" className="sm:col-span-2">
                  <div className="flex flex-col gap-1.5">
                    <span className="flex items-center gap-2 text-[13px] text-gray-1000">
                      <GitBranch size={13} className="text-gray-700" />
                      {current.branch}
                    </span>
                    <span className="flex items-center gap-2 text-[13px] text-gray-900">
                      <GitCommit size={13} className="text-gray-700" />
                      <span className="font-mono">{current.commitSha.slice(0, 7)}</span>
                      <span className="truncate">{current.commitMessage}</span>
                    </span>
                  </div>
                </Field>
              </div>
            </>
          ) : (
            <div className="p-10 text-center">
              <p className="text-sm text-gray-900">
                No production deployment yet. Push to{" "}
                <span className="text-gray-1000">{project.productionBranch}</span> or redeploy.
              </p>
              <Button className="mt-5" onClick={redeploy}>
                Deploy now
              </Button>
            </div>
          )}
        </Card>

        {/* Sidebar */}
        <div className="flex flex-col gap-6">
          <Card>
            <div className="border-b border-gray-400 px-5 py-3.5">
              <h2 className="text-sm font-medium text-gray-1000">Repository</h2>
            </div>
            <div className="flex flex-col gap-4 p-5">
              <a
                href={`https://github.com/${project.gitRepo}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 text-[13px] text-gray-1000 hover:underline"
              >
                <GitProviderIcon size={15} />
                {project.gitRepo}
                <ExternalLink size={12} className="text-gray-700" />
              </a>
              <Field label="Production Branch">
                <span className="text-[13px] text-gray-1000">{project.productionBranch}</span>
              </Field>
              <Field label="Root Directory">
                <span className="font-mono text-[13px] text-gray-1000">{project.rootDirectory}</span>
              </Field>
              <Field label="Node.js Version">
                <span className="text-[13px] text-gray-1000">{project.nodeVersion}</span>
              </Field>
              <Field label="Function Region">
                <span className="text-[13px] text-gray-1000">
                  {REGION_FLAGS[project.settings.functionRegion]}{" "}
                  {REGION_NAMES[project.settings.functionRegion]}
                </span>
              </Field>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between border-b border-gray-400 px-5 py-3.5">
              <h2 className="text-sm font-medium text-gray-1000">Active Branches</h2>
              <Link
                href={`/dashboard/${project.name}/deployments`}
                className="text-xs text-gray-900 hover:text-gray-1000"
              >
                View all
              </Link>
            </div>
            {previews.length === 0 ? (
              <p className="p-5 text-sm text-gray-700">No preview deployments yet.</p>
            ) : (
              <div className="divide-y divide-gray-300">
                {previews.map((d) => (
                  <Link
                    key={d.id}
                    href={`/dashboard/${project.name}/deployments/${d.id}`}
                    className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-background-200"
                  >
                    <GitBranch size={13} className="shrink-0 text-gray-700" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] text-gray-1000">{d.branch}</p>
                      <p className="truncate text-xs text-gray-700">{timeAgo(d.createdAt)}</p>
                    </div>
                    <StatusBadge state={d.state} showLabel={false} />
                  </Link>
                ))}
              </div>
            )}
          </Card>

          {current && (
            <Card>
              <div className="border-b border-gray-400 px-5 py-3.5">
                <h2 className="text-sm font-medium text-gray-1000">Build</h2>
              </div>
              <div className="grid grid-cols-2 gap-4 p-5">
                <Field label="Duration">
                  <span className="text-[13px] text-gray-1000">
                    {formatDuration(current.buildDurationMs)}
                  </span>
                </Field>
                <Field label="Output Size">
                  <span className="text-[13px] text-gray-1000">
                    {formatBytes(current.outputSizeBytes)}
                  </span>
                </Field>
                <Field label="Build Region">
                  <span className="text-[13px] text-gray-1000">
                    {REGION_FLAGS[current.region]} {current.region}
                  </span>
                </Field>
                <Field label="Source">
                  <span className="text-[13px] capitalize text-gray-1000">{current.source}</span>
                </Field>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Rollback confirmation */}
      <Modal
        open={!!rollbackTarget}
        onClose={() => setRollbackTarget(null)}
        title="Instant Rollback"
        description="Production traffic will move to the selected deployment immediately. No rebuild is required."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRollbackTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                store.rollbackTo(rollbackTarget!);
                toast({ message: "Rolled back production", type: "success" });
                setRollbackTarget(null);
              }}
            >
              Roll Back
            </Button>
          </>
        }
      >
        {rollbackTarget && (
          <div className="rounded-lg border border-gray-400 bg-background-200 p-4">
            <p className="font-mono text-[13px] text-gray-1000">
              {store.getDeployment(rollbackTarget)?.url}
            </p>
            <p className="mt-2 text-xs text-gray-900">
              {store.getDeployment(rollbackTarget)?.commitMessage}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="mb-1.5 text-xs text-gray-700">{label}</p>
      {children}
    </div>
  );
}

/** Stand-in for the screenshot Vercel renders of the production deployment. */
function BrowserPreview({
  domain,
  projectName,
  accent,
}: {
  domain: string;
  projectName: string;
  accent: string;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-gray-400 px-3 py-2">
        <div className="flex gap-1">
          <span className="h-2 w-2 rounded-full bg-gray-400" />
          <span className="h-2 w-2 rounded-full bg-gray-400" />
          <span className="h-2 w-2 rounded-full bg-gray-400" />
        </div>
        <div className="mx-auto max-w-[70%] truncate rounded bg-background-100 px-3 py-0.5 font-mono text-[10px] text-gray-700">
          {domain}
        </div>
      </div>

      <div
        className="flex flex-1 flex-col items-center justify-center gap-3"
        style={{
          background: `radial-gradient(110% 110% at 50% 0%, ${
            accent === "#000000" ? "rgba(120,120,120,0.14)" : `${accent}22`
          } 0%, transparent 65%)`,
        }}
      >
        <div className="h-2 w-24 rounded-full bg-gray-300" />
        <p className="text-lg font-semibold tracking-[-0.03em] text-gray-1000">{projectName}</p>
        <div className="flex gap-2">
          <div className="h-1.5 w-16 rounded-full bg-gray-300" />
          <div className="h-1.5 w-10 rounded-full bg-gray-300" />
        </div>
      </div>
    </div>
  );
}
