"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { FRAMEWORKS } from "@/lib/data/frameworks";
import type { Project } from "@/lib/data/types";
import { Avatar, Badge, Button, EmptyState, Input, Menu, MenuDivider, MenuItem, Modal, Select, useToast } from "@/components/ui";
import { StatusDot } from "@/components/dashboard/status";
import {
  Box, ExternalLink, GitBranch, GitHubIcon, GitLabIcon, BitbucketIcon, Grid, List,
  MoreHorizontal, Plus, Search, Settings, Star, Trash,
} from "@/components/icons";
import { cn, timeAgo } from "@/lib/utils";

type SortKey = "activity" | "name" | "created";

export default function ProjectsPage() {
  const store = useStore();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("activity");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [confirmName, setConfirmName] = useState("");

  const latestFor = (projectId: string) => store.projectDeployments(projectId)[0];

  const projects = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = store.teamProjects.filter(
      (p) => !q || p.name.toLowerCase().includes(q) || p.gitRepo.toLowerCase().includes(q)
    );

    const sorted = [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "created") return b.createdAt - a.createdAt;
      return (latestFor(b.id)?.createdAt ?? 0) - (latestFor(a.id)?.createdAt ?? 0);
    });

    // Favorites always float to the top, as in the real dashboard.
    return [...sorted.filter((p) => p.favorite), ...sorted.filter((p) => !p.favorite)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.teamProjects, store.deployments, query, sort]);

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      {/* Toolbar */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="min-w-[200px] flex-1">
          <Input
            placeholder="Search Projects…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            prefix={<Search size={15} />}
          />
        </div>

        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="w-auto min-w-[150px]"
        >
          <option value="activity">Sort by activity</option>
          <option value="name">Sort by name</option>
          <option value="created">Sort by created</option>
        </Select>

        <div className="flex h-10 items-center rounded-md border border-gray-400 p-0.5">
          <button
            onClick={() => setView("grid")}
            aria-label="Grid view"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded",
              view === "grid" ? "bg-gray-200 text-gray-1000" : "text-gray-700 hover:text-gray-1000"
            )}
          >
            <Grid size={15} />
          </button>
          <button
            onClick={() => setView("list")}
            aria-label="List view"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded",
              view === "list" ? "bg-gray-200 text-gray-1000" : "text-gray-700 hover:text-gray-1000"
            )}
          >
            <List size={15} />
          </button>
        </div>

        <Menu
          align="end"
          trigger={
            <Button prefix={<Plus size={14} />} size="medium">
              Add New…
            </Button>
          }
        >
          <>
            <MenuItem icon={<Box size={15} />} href="/new">
              Project
            </MenuItem>
            <MenuItem icon={<GitBranch size={15} />} href="/templates">
              From Template
            </MenuItem>
            <MenuDivider />
            <MenuItem icon={<Settings size={15} />} href="/dashboard/team/domains">
              Domain
            </MenuItem>
            <MenuItem icon={<Box size={15} />} href="/dashboard/team/storage">
              Storage
            </MenuItem>
          </>
        </Menu>
      </div>

      {/* Projects */}
      {projects.length === 0 ? (
        <EmptyState
          icon={<Box size={32} />}
          title={query ? "No projects match your search" : "No projects yet"}
          description={
            query
              ? "Try a different search term."
              : "Import a Git repository to create your first project on this team."
          }
          action={
            query ? (
              <Button variant="secondary" onClick={() => setQuery("")}>
                Clear search
              </Button>
            ) : (
              <Button href="/new" prefix={<Plus size={14} />}>
                Create a Project
              </Button>
            )
          }
        />
      ) : view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={() => {
                setDeleting(project);
                setConfirmName("");
              }}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-400 bg-background-100">
          {projects.map((project, i) => (
            <ProjectRow
              key={project.id}
              project={project}
              first={i === 0}
              onDelete={() => {
                setDeleting(project);
                setConfirmName("");
              }}
            />
          ))}
        </div>
      )}

      {/* Delete confirmation */}
      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete Project"
        description={`This will permanently delete ${deleting?.name} and all of its deployments. This action cannot be undone.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="error"
              disabled={confirmName !== deleting?.name}
              onClick={() => {
                store.deleteProject(deleting!.id);
                toast({ message: `Deleted ${deleting!.name}`, type: "success" });
                setDeleting(null);
              }}
            >
              Delete Project
            </Button>
          </>
        }
      >
        <Input
          label={`Type "${deleting?.name}" to confirm`}
          value={confirmName}
          onChange={(e) => setConfirmName(e.target.value)}
          autoFocus
        />
      </Modal>
    </div>
  );
}

/* ------------------------------------------------------------------ Card */

function GitIcon({ provider }: { provider: Project["gitProvider"] }) {
  if (provider === "gitlab") return <GitLabIcon size={13} />;
  if (provider === "bitbucket") return <BitbucketIcon size={13} />;
  return <GitHubIcon size={13} />;
}

function ProjectCard({ project, onDelete }: { project: Project; onDelete: () => void }) {
  const store = useStore();
  const latest = store.projectDeployments(project.id)[0];
  const meta = FRAMEWORKS[project.framework];
  const primary = project.domains.find((d) => d.isPrimary) ?? project.domains[0];

  return (
    <div className="group relative rounded-xl border border-gray-400 bg-background-100 p-5 transition-colors hover:border-gray-500">
      <div className="flex items-start gap-3">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
          style={{ background: meta.color === "#000000" ? "var(--ds-gray-1000)" : meta.color }}
        >
          <span className={cn(meta.color === "#000000" && "text-background-100")}>{meta.glyph}</span>
        </span>

        <div className="min-w-0 flex-1">
          <Link
            href={`/dashboard/${project.name}`}
            className="block truncate text-[15px] font-medium text-gray-1000 hover:underline"
          >
            {project.name}
          </Link>
          {primary ? (
            <a
              href={`https://${primary.name}`}
              target="_blank"
              rel="noreferrer"
              className="mt-0.5 block truncate text-[13px] text-gray-900 hover:text-gray-1000"
              onClick={(e) => e.stopPropagation()}
            >
              {primary.name}
            </a>
          ) : (
            <span className="mt-0.5 block text-[13px] text-gray-700">No domain assigned</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => store.toggleFavorite(project.id)}
            aria-label={project.favorite ? "Unfavorite" : "Favorite"}
            className={cn(
              "rounded p-1.5 transition-colors",
              project.favorite
                ? "text-amber-700"
                : "text-gray-700 opacity-0 hover:bg-gray-200 hover:text-gray-1000 group-hover:opacity-100"
            )}
          >
            <Star size={14} />
          </button>

          <Menu
            align="end"
            trigger={
              <button
                className="rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
                aria-label="Project actions"
              >
                <MoreHorizontal size={15} />
              </button>
            }
          >
            <>
              <MenuItem href={`/dashboard/${project.name}`}>Open Project</MenuItem>
              <MenuItem href={`/dashboard/${project.name}/settings`} icon={<Settings size={15} />}>
                Settings
              </MenuItem>
              {primary && (
                <MenuItem
                  href={`https://${primary.name}`}
                  external
                  icon={<ExternalLink size={15} />}
                >
                  Visit
                </MenuItem>
              )}
              <MenuDivider />
              <MenuItem danger icon={<Trash size={15} />} onClick={onDelete}>
                Delete Project
              </MenuItem>
            </>
          </Menu>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-lg border border-gray-400 bg-background-200 px-3 py-2">
        <GitIcon provider={project.gitProvider} />
        <span className="truncate text-[13px] text-gray-900">{project.gitRepo}</span>
      </div>

      {latest ? (
        <div className="mt-4">
          <p className="truncate text-[13px] text-gray-1000">{latest.commitMessage}</p>
          <div className="mt-2 flex items-center gap-2 text-xs text-gray-700">
            <StatusDot state={latest.state} size={7} />
            <span>{timeAgo(latest.createdAt)}</span>
            <span>on</span>
            <span className="flex items-center gap-1 truncate">
              <GitBranch size={11} />
              {latest.branch}
            </span>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-[13px] text-gray-700">No deployments yet</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- Row */

function ProjectRow({
  project,
  first,
  onDelete,
}: {
  project: Project;
  first: boolean;
  onDelete: () => void;
}) {
  const store = useStore();
  const latest = store.projectDeployments(project.id)[0];
  const meta = FRAMEWORKS[project.framework];
  const primary = project.domains.find((d) => d.isPrimary) ?? project.domains[0];

  return (
    <div
      className={cn(
        "flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-background-200",
        !first && "border-t border-gray-400"
      )}
    >
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
        style={{ background: meta.color === "#000000" ? "var(--ds-gray-1000)" : meta.color }}
      >
        <span className={cn(meta.color === "#000000" && "text-background-100")}>{meta.glyph}</span>
      </span>

      <div className="min-w-0 flex-1">
        <Link
          href={`/dashboard/${project.name}`}
          className="block truncate text-sm font-medium text-gray-1000 hover:underline"
        >
          {project.name}
        </Link>
        <span className="block truncate text-xs text-gray-700">
          {primary?.name ?? project.gitRepo}
        </span>
      </div>

      <div className="hidden min-w-0 flex-1 items-center gap-2 md:flex">
        <GitIcon provider={project.gitProvider} />
        <span className="truncate text-[13px] text-gray-900">{project.gitRepo}</span>
      </div>

      {latest && (
        <div className="hidden items-center gap-2 text-xs text-gray-700 lg:flex">
          <StatusDot state={latest.state} size={7} />
          <span className="w-16">{timeAgo(latest.createdAt)}</span>
        </div>
      )}

      {project.favorite && <Star size={14} className="shrink-0 text-amber-700" />}

      <Menu
        align="end"
        trigger={
          <button
            className="shrink-0 rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
            aria-label="Project actions"
          >
            <MoreHorizontal size={15} />
          </button>
        }
      >
        <>
          <MenuItem href={`/dashboard/${project.name}`}>Open Project</MenuItem>
          <MenuItem href={`/dashboard/${project.name}/settings`}>Settings</MenuItem>
          <MenuItem onClick={() => store.toggleFavorite(project.id)}>
            {project.favorite ? "Remove from favorites" : "Add to favorites"}
          </MenuItem>
          <MenuDivider />
          <MenuItem danger onClick={onDelete}>
            Delete Project
          </MenuItem>
        </>
      </Menu>
    </div>
  );
}
