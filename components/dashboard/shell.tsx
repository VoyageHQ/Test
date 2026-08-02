"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { ThemeToggle } from "@/components/theme";
import { Avatar, Badge, Button, Kbd, Menu, MenuDivider, MenuItem, MenuLabel, Modal, Input } from "@/components/ui";
import {
  Bell, Book, Check, ChevronRight, ChevronUpDown, Cross, LogOut, Menu as MenuIcon,
  Plus, Search, Settings, User, VercelLogo,
} from "@/components/icons";
import { cn } from "@/lib/utils";

const TEAM_TABS = [
  { label: "Overview", href: "/dashboard" },
  { label: "Integrations", href: "/dashboard/team/integrations" },
  { label: "Activity", href: "/dashboard/team/activity" },
  { label: "Domains", href: "/dashboard/team/domains" },
  { label: "Usage", href: "/dashboard/team/usage" },
  { label: "Observability", href: "/dashboard/team/observability" },
  { label: "Storage", href: "/dashboard/team/storage" },
  { label: "AI", href: "/dashboard/team/ai" },
  { label: "Support", href: "/help" },
  { label: "Settings", href: "/dashboard/team/settings" },
];

export function projectTabs(project: string) {
  return [
    { label: "Project", href: `/dashboard/${project}` },
    { label: "Deployments", href: `/dashboard/${project}/deployments` },
    { label: "Analytics", href: `/dashboard/${project}/analytics` },
    { label: "Speed Insights", href: `/dashboard/${project}/speed-insights` },
    { label: "Logs", href: `/dashboard/${project}/logs` },
    { label: "Observability", href: `/dashboard/${project}/observability` },
    { label: "Firewall", href: `/dashboard/${project}/firewall` },
    { label: "Settings", href: `/dashboard/${project}/settings` },
  ];
}

const PLAN_LABEL: Record<string, string> = {
  hobby: "Hobby",
  pro: "Pro",
  enterprise: "Enterprise",
};

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const store = useStore();

  // /dashboard/<project>/... — "team" is the reserved team-level namespace.
  const segments = pathname.split("/").filter(Boolean);
  const projectSlug =
    segments[0] === "dashboard" && segments[1] && segments[1] !== "team" ? segments[1] : null;
  const project = projectSlug ? store.getProject(projectSlug) : undefined;

  const tabs = project ? projectTabs(project.name) : TEAM_TABS;

  return (
    <div className="flex min-h-screen flex-col bg-background-200">
      <header className="sticky top-0 z-40 border-b border-gray-400 bg-background-100">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
          <Link href="/dashboard" className="shrink-0 text-gray-1000" aria-label="Vercel dashboard">
            <VercelLogo size={20} />
          </Link>

          <Slash />
          <TeamSwitcher />

          {project && (
            <>
              <Slash />
              <ProjectSwitcher current={project.name} />
            </>
          )}

          <div className="ml-auto flex items-center gap-1.5">
            <CommandTrigger />
            <Button href="/contact" variant="tertiary" size="small" className="hidden lg:inline-flex">
              Feedback
            </Button>
            <Link
              href="/changelog"
              className="hidden h-8 items-center rounded-md px-2 text-sm text-gray-900 transition-colors hover:bg-gray-100 hover:text-gray-1000 lg:inline-flex"
            >
              Changelog
            </Link>
            <Link
              href="/docs"
              className="hidden h-8 w-8 items-center justify-center rounded-md text-gray-900 transition-colors hover:bg-gray-100 hover:text-gray-1000 sm:inline-flex"
              aria-label="Documentation"
            >
              <Book size={16} />
            </Link>
            <NotificationsMenu />
            <ThemeToggle compact />
            <AccountMenu />
          </div>
        </div>

        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-4 sm:px-6">
          {tabs.map((tab) => {
            const active =
              tab.href === "/dashboard" || tab.href === `/dashboard/${projectSlug}`
                ? pathname === tab.href
                : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  "relative whitespace-nowrap px-3 pb-3 pt-1 text-sm transition-colors",
                  active
                    ? "text-gray-1000 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-gray-1000"
                    : "text-gray-900 hover:text-gray-1000"
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-gray-400 bg-background-100 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-gray-700">
          <Link href="/" className="text-gray-1000">
            <VercelLogo size={14} />
          </Link>
          <span>© {new Date().getFullYear()} Vercel Inc.</span>
          <Link href="/docs" className="hover:text-gray-1000">
            Docs
          </Link>
          <Link href="/help" className="hover:text-gray-1000">
            Help
          </Link>
          <Link href="/status" className="hover:text-gray-1000">
            Status
          </Link>
          <Link href="/legal/privacy-policy" className="hover:text-gray-1000">
            Privacy
          </Link>
          <button
            onClick={() => {
              if (confirm("Reset all local dashboard data back to the seeded state?")) {
                store.resetAll();
              }
            }}
            className="ml-auto hover:text-gray-1000"
          >
            Reset demo data
          </button>
        </div>
      </footer>
    </div>
  );
}

function Slash() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      className="hidden shrink-0 text-gray-400 sm:block"
      aria-hidden
    >
      <path d="M16.88 3.549L7.12 20.451" strokeWidth="1.5" />
    </svg>
  );
}

function CommandTrigger() {
  return (
    <button
      onClick={() =>
        document.dispatchEvent(
          new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true })
        )
      }
      className="hidden h-8 items-center gap-2 rounded-md border border-gray-400 pl-2.5 pr-1.5 text-sm text-gray-700 transition-colors hover:border-gray-500 md:flex"
    >
      <Search size={14} />
      <span className="pr-6">Search…</span>
      <Kbd>⌘K</Kbd>
    </button>
  );
}

function TeamSwitcher() {
  const store = useStore();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  return (
    <>
      <Menu
        width={280}
        trigger={
          <button className="flex h-8 items-center gap-2 rounded-md px-2 transition-colors hover:bg-gray-100">
            <Avatar name={store.currentTeam.name} size={22} square />
            <span className="max-w-[160px] truncate text-sm font-medium text-gray-1000">
              {store.currentTeam.name}
            </span>
            <Badge variant="gray-subtle">{PLAN_LABEL[store.currentTeam.plan]}</Badge>
            <ChevronUpDown size={13} className="text-gray-700" />
          </button>
        }
      >
        {(close) => (
          <>
            <MenuLabel>Teams</MenuLabel>
            {store.teams.map((team) => (
              <MenuItem
                key={team.id}
                icon={<Avatar name={team.name} size={18} square />}
                suffix={team.id === store.currentTeamId ? <Check size={13} /> : undefined}
                onClick={() => {
                  store.switchTeam(team.id);
                  router.push("/dashboard");
                  close();
                }}
              >
                {team.name}
              </MenuItem>
            ))}
            <MenuDivider />
            <MenuItem
              icon={<Plus size={15} />}
              onClick={() => {
                setCreating(true);
                close();
              }}
            >
              Create Team
            </MenuItem>
            <MenuItem icon={<Settings size={15} />} href="/dashboard/team/settings">
              Team Settings
            </MenuItem>
          </>
        )}
      </Menu>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Create a Team"
        description="Teams let you collaborate on projects with shared billing and access controls."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button
              disabled={!name.trim()}
              onClick={() => {
                store.createTeam(name.trim());
                setName("");
                setCreating(false);
                router.push("/dashboard");
              }}
            >
              Create Team
            </Button>
          </>
        }
      >
        <Input
          label="Team Name"
          placeholder="Acme Corp"
          value={name}
          onChange={(e) => setName(e.target.value)}
          hint="You can change this later in team settings."
          autoFocus
        />
      </Modal>
    </>
  );
}

function ProjectSwitcher({ current }: { current: string }) {
  const store = useStore();
  const [query, setQuery] = useState("");
  const projects = store.teamProjects.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Menu
      width={280}
      trigger={
        <button className="flex h-8 items-center gap-2 rounded-md px-2 transition-colors hover:bg-gray-100">
          <span className="max-w-[180px] truncate text-sm font-medium text-gray-1000">{current}</span>
          <ChevronUpDown size={13} className="text-gray-700" />
        </button>
      }
    >
      {(close) => (
        <>
          <div className="p-1 pb-2">
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find project…"
              className="h-8 w-full rounded-md border border-gray-400 bg-background-100 px-2.5 text-sm text-gray-1000 outline-none placeholder:text-gray-700 focus:border-gray-1000"
            />
          </div>
          <div className="max-h-64 overflow-y-auto">
            {projects.length === 0 && (
              <p className="px-2.5 py-4 text-center text-xs text-gray-700">No projects found</p>
            )}
            {projects.map((p) => (
              <MenuItem
                key={p.id}
                href={`/dashboard/${p.name}`}
                onClick={close}
                suffix={p.name === current ? <Check size={13} /> : undefined}
              >
                {p.name}
              </MenuItem>
            ))}
          </div>
          <MenuDivider />
          <MenuItem icon={<Plus size={15} />} href="/new" onClick={close}>
            New Project
          </MenuItem>
        </>
      )}
    </Menu>
  );
}

function NotificationsMenu() {
  const store = useStore();
  const recent = store.activity.slice(0, 6);

  return (
    <Menu
      align="end"
      width={340}
      trigger={
        <button
          className="relative flex h-8 w-8 items-center justify-center rounded-md text-gray-900 transition-colors hover:bg-gray-100 hover:text-gray-1000"
          aria-label="Notifications"
        >
          <Bell size={16} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-700" />
        </button>
      }
    >
      <>
        <MenuLabel>Notifications</MenuLabel>
        {recent.map((a) => (
          <MenuItem key={a.id} href={a.projectId ? `/dashboard/${a.target}` : "/dashboard"}>
            <span className="block truncate text-[13px]">
              <span className="text-gray-1000">{a.actor}</span>{" "}
              <span className="text-gray-900">{a.action}</span>{" "}
              <span className="text-gray-1000">{a.target}</span>
            </span>
          </MenuItem>
        ))}
        <MenuDivider />
        <MenuItem href="/dashboard/team/activity">View all activity</MenuItem>
      </>
    </Menu>
  );
}

function AccountMenu() {
  const store = useStore();

  return (
    <Menu
      align="end"
      width={240}
      trigger={
        <button className="ml-1 rounded-full transition-opacity hover:opacity-80" aria-label="Account">
          <Avatar name={store.user.name} size={28} />
        </button>
      }
    >
      <>
        <div className="px-2.5 py-2">
          <p className="truncate text-sm font-medium text-gray-1000">{store.user.name}</p>
          <p className="truncate text-xs text-gray-700">{store.user.email}</p>
        </div>
        <MenuDivider />
        <MenuItem icon={<User size={15} />} href="/dashboard/team/account">
          Account Settings
        </MenuItem>
        <MenuItem icon={<Plus size={15} />} href="/new">
          Create Project
        </MenuItem>
        <MenuItem icon={<Book size={15} />} href="/docs">
          Documentation
        </MenuItem>
        <MenuDivider />
        <MenuItem icon={<LogOut size={15} />} href="/login">
          Log Out
        </MenuItem>
      </>
    </Menu>
  );
}

/* ------------------------------------------------------ Loading skeleton */

export function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-background-200">
      <header className="border-b border-gray-400 bg-background-100">
        <div className="flex h-16 items-center gap-4 px-6">
          <div className="skeleton h-5 w-5 rounded" />
          <div className="skeleton h-6 w-36 rounded-md" />
          <div className="ml-auto flex gap-2">
            <div className="skeleton h-8 w-40 rounded-md" />
            <div className="skeleton h-7 w-7 rounded-full" />
          </div>
        </div>
        <div className="flex gap-5 px-6 pb-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="skeleton h-4 w-20 rounded" />
          ))}
        </div>
      </header>
      <div className="mx-auto w-full max-w-[1400px] px-6 py-8">
        <div className="skeleton mb-6 h-10 w-full rounded-lg" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-40 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

export { MenuIcon, Cross, ChevronRight };
