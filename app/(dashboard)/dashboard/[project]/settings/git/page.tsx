"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { SettingsRow, SettingsSection } from "@/components/dashboard/settings";
import {
  Badge, Button, CopyButton, Input, Note, Switch, Textarea, useToast,
} from "@/components/ui";
import { BitbucketIcon, GitHubIcon, GitLabIcon, Plus, Trash } from "@/components/icons";
import { randomId } from "@/lib/utils";

interface DeployHook {
  id: string;
  name: string;
  branch: string;
  url: string;
}

export default function GitSettingsPage() {
  const project = useProjectParam();
  const store = useStore();
  const { toast } = useToast();

  const [branch, setBranch] = useState(project?.productionBranch ?? "main");
  const [ignoredStep, setIgnoredStep] = useState("");
  const [hooks, setHooks] = useState<DeployHook[]>([
    {
      id: "hook_1",
      name: "Rebuild content",
      branch: "main",
      url: `https://api.vercel.com/v1/integrations/deploy/prj_${randomId(16)}/${randomId(10)}`,
    },
  ]);
  const [hookName, setHookName] = useState("");
  const [hookBranch, setHookBranch] = useState("main");
  const [autoDeploy, setAutoDeploy] = useState(true);
  const [previewComments, setPreviewComments] = useState(true);

  if (!project) return <ProjectNotFound />;

  const Icon =
    project.gitProvider === "gitlab"
      ? GitLabIcon
      : project.gitProvider === "bitbucket"
        ? BitbucketIcon
        : GitHubIcon;

  return (
    <>
      <SettingsSection
        title="Connected Git Repository"
        description="Deployments are created automatically on every push to this repository."
        footerNote="Disconnecting stops automatic deployments but keeps existing ones."
        footer={
          <Button
            variant="error"
            onClick={() => toast({ message: "Disconnecting is disabled in this replica", type: "error" })}
          >
            Disconnect
          </Button>
        }
      >
        <div className="flex items-center gap-3 rounded-lg border border-gray-400 bg-background-200 px-4 py-3">
          <Icon size={18} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-gray-1000">{project.gitRepo}</p>
            <p className="text-xs capitalize text-gray-700">{project.gitProvider}</p>
          </div>
          <Badge variant="green-subtle">Connected</Badge>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Production Branch"
        description="Pushes to this branch create production deployments. Every other branch creates a preview deployment."
        footer={
          <Button
            onClick={() => {
              store.updateProject(project.id, { productionBranch: branch.trim() || "main" });
              toast({ message: "Production branch updated", type: "success" });
            }}
          >
            Save
          </Button>
        }
      >
        <div className="max-w-md">
          <Input value={branch} onChange={(e) => setBranch(e.target.value)} />
        </div>
      </SettingsSection>

      <SettingsSection title="Deployment Behavior">
        <div>
          <SettingsRow
            label="Automatic deployments from Git"
            description="Create a deployment on every push. Turn this off to deploy only from the CLI or API."
          >
            <Switch checked={autoDeploy} onCheckedChange={setAutoDeploy} label="Automatic deployments" />
          </SettingsRow>

          <SettingsRow
            label="Comments on Preview Deployments"
            description="Let teammates and invited collaborators leave feedback directly on preview URLs."
          >
            <Switch
              checked={previewComments}
              onCheckedChange={(v) => {
                setPreviewComments(v);
                store.updateProjectSettings(project.id, { commentsOnPreview: v });
              }}
              label="Preview comments"
            />
          </SettingsRow>

          <SettingsRow
            label="Automatically assign custom domains"
            description="New production deployments automatically take over this project's custom domains."
          >
            <Switch
              checked={project.settings.autoAssignCustomDomains}
              onCheckedChange={(v) =>
                store.updateProjectSettings(project.id, { autoAssignCustomDomains: v })
              }
              label="Auto assign domains"
            />
          </SettingsRow>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Ignored Build Step"
        description="A command that decides whether to continue with a build. Exit code 0 cancels the build; exit code 1 continues it."
        footerNote="Leave blank to always build."
        footer={
          <Button onClick={() => toast({ message: "Ignored build step saved", type: "success" })}>
            Save
          </Button>
        }
      >
        <Textarea
          rows={2}
          placeholder="git diff HEAD^ HEAD --quiet ./apps/web"
          value={ignoredStep}
          onChange={(e) => setIgnoredStep(e.target.value)}
          className="font-mono"
        />
      </SettingsSection>

      <SettingsSection
        title="Deploy Hooks"
        description="A deploy hook is a URL that triggers a deployment when it receives an HTTP POST. Use them to rebuild when content changes in an external system."
      >
        <div className="flex flex-col gap-4">
          {hooks.length > 0 && (
            <div className="overflow-hidden rounded-lg border border-gray-400">
              {hooks.map((hook, i) => (
                <div
                  key={hook.id}
                  className={`flex flex-wrap items-center gap-3 px-4 py-3 ${
                    i > 0 ? "border-t border-gray-300" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-gray-1000">{hook.name}</p>
                    <p className="text-xs text-gray-700">Branch: {hook.branch}</p>
                  </div>
                  <div className="flex min-w-0 items-center gap-1">
                    <code className="max-w-[220px] truncate rounded border border-gray-400 bg-background-200 px-2 py-1 font-mono text-xs text-gray-900">
                      {hook.url}
                    </code>
                    <CopyButton value={hook.url} label="deploy hook URL" />
                  </div>
                  <button
                    onClick={() => setHooks((h) => h.filter((x) => x.id !== hook.id))}
                    className="rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-red-900"
                    aria-label="Delete hook"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              placeholder="Hook name"
              value={hookName}
              onChange={(e) => setHookName(e.target.value)}
            />
            <Input
              placeholder="Branch"
              value={hookBranch}
              onChange={(e) => setHookBranch(e.target.value)}
            />
            <Button
              prefix={<Plus size={14} />}
              disabled={!hookName.trim()}
              onClick={() => {
                setHooks((h) => [
                  ...h,
                  {
                    id: randomId(8),
                    name: hookName.trim(),
                    branch: hookBranch.trim() || "main",
                    url: `https://api.vercel.com/v1/integrations/deploy/${project.id}/${randomId(10)}`,
                  },
                ]);
                setHookName("");
                toast({ message: "Deploy hook created", type: "success" });
              }}
            >
              Create Hook
            </Button>
          </div>
        </div>
      </SettingsSection>

      <Note type="info">
        Trigger a hook with <code className="font-mono">curl -X POST &lt;hook-url&gt;</code>. In this
        replica the URLs are generated but not callable.
      </Note>
    </>
  );
}
