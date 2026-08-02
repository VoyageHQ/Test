"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import type { Project } from "@/lib/data/types";
import { Button, EmptyState } from "@/components/ui";
import { Box } from "@/components/icons";
import { cn } from "@/lib/utils";

/** Resolves the `[project]` route param, or renders a not-found state. */
export function useProjectParam(): Project | null {
  const params = useParams<{ project: string }>();
  const store = useStore();
  return store.getProject(params.project) ?? null;
}

export function ProjectNotFound() {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-16 sm:px-6">
      <EmptyState
        icon={<Box size={32} />}
        title="Project not found"
        description="This project may have been deleted, or it belongs to a different team."
        action={
          <Button href="/dashboard" variant="secondary">
            Back to Projects
          </Button>
        }
      />
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-heading-1 text-gray-1000">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-gray-900">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function SettingsNav({ project }: { project: Project }) {
  return (
    <nav className="flex flex-col gap-0.5">
      {[
        { label: "General", href: `/dashboard/${project.name}/settings` },
        { label: "Domains", href: `/dashboard/${project.name}/settings/domains` },
        { label: "Environment Variables", href: `/dashboard/${project.name}/settings/environment-variables` },
        { label: "Git", href: `/dashboard/${project.name}/settings/git` },
        { label: "Functions", href: `/dashboard/${project.name}/settings/functions` },
        { label: "Deployment Protection", href: `/dashboard/${project.name}/settings/deployment-protection` },
        { label: "Security", href: `/dashboard/${project.name}/settings/security` },
        { label: "Advanced", href: `/dashboard/${project.name}/settings/advanced` },
      ].map((item) => (
        <SettingsNavLink key={item.href} href={item.href} label={item.label} />
      ))}
    </nav>
  );
}

function SettingsNavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={cn(
        "rounded-md px-3 py-2 text-sm transition-colors",
        active ? "bg-gray-200 font-medium text-gray-1000" : "text-gray-900 hover:bg-gray-200 hover:text-gray-1000"
      )}
    >
      {label}
    </Link>
  );
}
