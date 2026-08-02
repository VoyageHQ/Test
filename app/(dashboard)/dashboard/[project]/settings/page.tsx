"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { FRAMEWORKS, FRAMEWORK_LIST } from "@/lib/data/frameworks";
import type { Framework } from "@/lib/data/types";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { SettingsSection } from "@/components/dashboard/settings";
import { Button, Input, Select, useToast } from "@/components/ui";
import { slugify } from "@/lib/utils";

export default function GeneralSettingsPage() {
  const project = useProjectParam();
  const store = useStore();
  const router = useRouter();
  const { toast } = useToast();

  const [name, setName] = useState(project?.name ?? "");
  const [framework, setFramework] = useState<Framework>(project?.framework ?? "nextjs");
  const [rootDirectory, setRootDirectory] = useState(project?.rootDirectory ?? "./");
  const [buildCommand, setBuildCommand] = useState(project?.buildCommand ?? "");
  const [outputDirectory, setOutputDirectory] = useState(project?.outputDirectory ?? "");
  const [installCommand, setInstallCommand] = useState(project?.installCommand ?? "");
  const [nodeVersion, setNodeVersion] = useState(project?.nodeVersion ?? "22.x");
  const [nameError, setNameError] = useState("");

  if (!project) return <ProjectNotFound />;

  const meta = FRAMEWORKS[framework];

  const saveName = () => {
    const next = slugify(name);
    if (!next) {
      setNameError("Project name is required.");
      return;
    }
    if (["team", "new", "dashboard"].includes(next)) {
      setNameError(`"${next}" is reserved.`);
      return;
    }
    if (store.projects.some((p) => p.id !== project.id && p.name === next && p.teamId === project.teamId)) {
      setNameError("Another project on this team already uses that name.");
      return;
    }
    setNameError("");
    store.updateProject(project.id, { name: next });
    toast({ message: "Project name updated", type: "success" });
    router.replace(`/dashboard/${next}/settings`);
  };

  return (
    <>
      <SettingsSection
        title="Project Name"
        description="Used to identify your project on the dashboard, in Vercel CLI, and in the URL of your deployments."
        footerNote="Names may only contain lowercase letters, numbers, and hyphens."
        footer={
          <Button onClick={saveName} disabled={slugify(name) === project.name}>
            Save
          </Button>
        }
      >
        <div className="max-w-md">
          <Input value={name} onChange={(e) => setName(e.target.value)} error={nameError} />
        </div>
      </SettingsSection>

      <SettingsSection
        title="Framework Settings"
        description="When using a framework preset, Vercel applies the correct build command, output directory, and runtime adapters automatically."
        footerNote="Leave a build field blank to use the framework default."
        footer={
          <Button
            onClick={() => {
              store.updateProject(project.id, {
                framework,
                buildCommand: buildCommand || null,
                outputDirectory: outputDirectory || null,
                installCommand: installCommand || null,
              });
              toast({ message: "Build settings saved", type: "success" });
            }}
          >
            Save
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="max-w-md">
            <Select
              label="Framework Preset"
              value={framework}
              onChange={(e) => setFramework(e.target.value as Framework)}
            >
              {FRAMEWORK_LIST.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </Select>
          </div>

          <Input
            label="Build Command"
            placeholder={meta.buildCommand}
            value={buildCommand}
            onChange={(e) => setBuildCommand(e.target.value)}
          />
          <Input
            label="Output Directory"
            placeholder={meta.outputDirectory}
            value={outputDirectory}
            onChange={(e) => setOutputDirectory(e.target.value)}
          />
          <Input
            label="Install Command"
            placeholder={meta.installCommand}
            value={installCommand}
            onChange={(e) => setInstallCommand(e.target.value)}
          />
        </div>
      </SettingsSection>

      <SettingsSection
        title="Root Directory"
        description="The directory within your project where your source code is located. Leave it as ./ if your code is not in a subdirectory."
        footer={
          <Button
            onClick={() => {
              store.updateProject(project.id, { rootDirectory: rootDirectory || "./" });
              toast({ message: "Root directory saved", type: "success" });
            }}
          >
            Save
          </Button>
        }
      >
        <div className="max-w-md">
          <Input value={rootDirectory} onChange={(e) => setRootDirectory(e.target.value)} />
        </div>
      </SettingsSection>

      <SettingsSection
        title="Node.js Version"
        description="The Node.js version used for builds and for Serverless Functions at runtime."
        footerNote="Changing this affects the next deployment, not existing ones."
        footer={
          <Button
            onClick={() => {
              store.updateProject(project.id, { nodeVersion });
              toast({ message: "Node.js version saved", type: "success" });
            }}
          >
            Save
          </Button>
        }
      >
        <div className="max-w-xs">
          <Select value={nodeVersion} onChange={(e) => setNodeVersion(e.target.value)}>
            <option value="22.x">22.x (default)</option>
            <option value="20.x">20.x</option>
            <option value="18.x">18.x</option>
          </Select>
        </div>
      </SettingsSection>
    </>
  );
}
