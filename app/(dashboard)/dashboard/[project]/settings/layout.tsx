"use client";

import { ProjectNotFound, SettingsNav, useProjectParam } from "@/components/dashboard/project-header";

export default function ProjectSettingsLayout({ children }: { children: React.ReactNode }) {
  const project = useProjectParam();
  if (!project) return <ProjectNotFound />;

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-heading-1 text-gray-1000">Project Settings</h1>

      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-56">
          <div className="lg:sticky lg:top-32">
            <SettingsNav project={project} />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
      </div>
    </div>
  );
}
