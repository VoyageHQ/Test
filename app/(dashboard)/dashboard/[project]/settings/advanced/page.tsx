"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { SettingsRow, SettingsSection } from "@/components/dashboard/settings";
import { Button, CopyButton, Input, Modal, Select, Switch, useToast } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export default function AdvancedSettingsPage() {
  const project = useProjectParam();
  const store = useStore();
  const router = useRouter();
  const { toast } = useToast();

  const [transferTo, setTransferTo] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [confirmName, setConfirmName] = useState("");

  if (!project) return <ProjectNotFound />;

  const otherTeams = store.teams.filter((t) => t.id !== project.teamId);

  return (
    <>
      <SettingsSection
        title="Project ID"
        description="Use this identifier with the Vercel CLI and REST API."
      >
        <div className="flex max-w-md items-center gap-2 rounded-lg border border-gray-400 bg-background-200 px-3 py-2.5">
          <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-gray-1000">
            {project.id}
          </code>
          <CopyButton value={project.id} label="project ID" />
        </div>
        <p className="mt-3 text-xs text-gray-700">Created {formatDate(project.createdAt)}</p>
      </SettingsSection>

      <SettingsSection title="Directory Listing">
        <SettingsRow
          label="Enable directory listing"
          description="When a directory has no index file, show a listing of its contents instead of returning a 404."
        >
          <Switch
            checked={project.settings.directoryListing}
            onCheckedChange={(v) => {
              store.updateProjectSettings(project.id, { directoryListing: v });
              toast({ message: `Directory listing ${v ? "enabled" : "disabled"}` });
            }}
            label="Directory listing"
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection
        title="Transfer Project"
        description="Move this project to another team you belong to. Deployments, domains, and environment variables move with it."
        footerNote={
          otherTeams.length === 0
            ? "You need at least one other team to transfer a project."
            : "The project URL changes to reflect the new team."
        }
        footer={
          <Button
            variant="secondary"
            disabled={!transferTo}
            onClick={() => {
              const target = store.teams.find((t) => t.id === transferTo)!;
              store.transferProject(project.id, transferTo);
              store.switchTeam(transferTo);
              toast({ message: `Transferred to ${target.name}`, type: "success" });
              router.push(`/dashboard/${project.name}`);
            }}
          >
            Transfer
          </Button>
        }
      >
        <div className="max-w-md">
          <Select
            value={transferTo}
            onChange={(e) => setTransferTo(e.target.value)}
            disabled={otherTeams.length === 0}
          >
            <option value="">Select a team…</option>
            {otherTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </div>
      </SettingsSection>

      <SettingsSection
        danger
        title="Delete Project"
        description="Permanently removes this project, all of its deployments, and its domain assignments. This cannot be undone."
        footerNote="This action is irreversible."
        footer={
          <Button
            variant="error"
            onClick={() => {
              setDeleting(true);
              setConfirmName("");
            }}
          >
            Delete Project
          </Button>
        }
      />

      <Modal
        open={deleting}
        onClose={() => setDeleting(false)}
        title="Delete Project"
        description={`This will permanently delete ${project.name} and all of its deployments.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(false)}>
              Cancel
            </Button>
            <Button
              variant="error"
              disabled={confirmName !== project.name}
              onClick={() => {
                store.deleteProject(project.id);
                toast({ message: `Deleted ${project.name}`, type: "success" });
                router.push("/dashboard");
              }}
            >
              Delete Project
            </Button>
          </>
        }
      >
        <Input
          label={`Type "${project.name}" to confirm`}
          value={confirmName}
          onChange={(e) => setConfirmName(e.target.value)}
          autoFocus
        />
      </Modal>
    </>
  );
}
