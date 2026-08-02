"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { REGION_FLAGS, REGION_NAMES } from "@/lib/data/frameworks";
import type { Region } from "@/lib/data/types";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { SettingsRow, SettingsSection } from "@/components/dashboard/settings";
import { Badge, Button, Note, Select, Switch, useToast } from "@/components/ui";

const REGIONS: Region[] = ["iad1", "cle1", "sfo1", "cdg1", "fra1", "arn1", "hnd1", "sin1", "syd1", "gru1"];

export default function FunctionsSettingsPage() {
  const project = useProjectParam();
  const store = useStore();
  const { toast } = useToast();

  const [region, setRegion] = useState<Region>(project?.settings.functionRegion ?? "iad1");
  const [maxDuration, setMaxDuration] = useState("300");
  const [memory, setMemory] = useState("2048");

  if (!project) return <ProjectNotFound />;

  return (
    <>
      <SettingsSection
        title="Fluid Compute"
        description="Fluid compute lets one instance serve multiple concurrent invocations, reusing warm capacity while a request waits on I/O. You are billed for active CPU time rather than wall-clock duration."
        footerNote={
          project.settings.fluidCompute
            ? "Active CPU pricing is in effect for this project."
            : "Standard per-duration billing is in effect."
        }
      >
        <SettingsRow
          label="Enable Fluid compute"
          description="Recommended for AI and I/O-heavy workloads. No code changes required."
        >
          <Switch
            checked={project.settings.fluidCompute}
            onCheckedChange={(v) => {
              store.updateProjectSettings(project.id, { fluidCompute: v });
              toast({ message: v ? "Fluid compute enabled" : "Fluid compute disabled" });
            }}
            label="Fluid compute"
          />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection
        title="Function Region"
        description="Serverless Functions execute in this region by default. Choose the region closest to your database to minimize round trips."
        footer={
          <Button
            onClick={() => {
              store.updateProjectSettings(project.id, { functionRegion: region });
              toast({ message: "Function region saved", type: "success" });
            }}
          >
            Save
          </Button>
        }
      >
        <div className="max-w-md">
          <Select value={region} onChange={(e) => setRegion(e.target.value as Region)}>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {REGION_FLAGS[r]} {REGION_NAMES[r]} — {r}
              </option>
            ))}
          </Select>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Advanced Settings"
        description="These apply to every function in the project unless overridden per-route in vercel.json."
        footer={<Button onClick={() => toast({ message: "Function settings saved", type: "success" })}>Save</Button>}
      >
        <div className="grid max-w-xl gap-4 sm:grid-cols-2">
          <Select
            label="Max Duration"
            value={maxDuration}
            onChange={(e) => setMaxDuration(e.target.value)}
          >
            <option value="60">60 seconds</option>
            <option value="300">300 seconds (Pro)</option>
            <option value="900">900 seconds (Enterprise)</option>
          </Select>
          <Select label="Memory" value={memory} onChange={(e) => setMemory(e.target.value)}>
            <option value="1024">1 GB</option>
            <option value="2048">2 GB</option>
            <option value="3008">3 GB</option>
            <option value="4096">4 GB (Pro)</option>
          </Select>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Skew Protection"
        description="Guarantees that a client keeps talking to the exact deployment version it was served, preventing errors when a long-lived session calls a changed API."
        footerNote={
          <>
            Retention window: <Badge variant="gray-subtle">12 hours</Badge> on Pro,{" "}
            <Badge variant="gray-subtle">7 days</Badge> on Enterprise
          </>
        }
      >
        <SettingsRow
          label="Enable Skew Protection"
          description="Requires the Vercel toolbar or the framework's built-in deployment ID header."
        >
          <Switch
            checked={project.settings.skewProtection}
            onCheckedChange={(v) => {
              store.updateProjectSettings(project.id, { skewProtection: v });
              toast({ message: v ? "Skew Protection enabled" : "Skew Protection disabled" });
            }}
            label="Skew Protection"
          />
        </SettingsRow>
      </SettingsSection>

      <Note type="info">
        Per-route overrides go in <code className="font-mono">vercel.json</code> under the{" "}
        <code className="font-mono">functions</code> key.
      </Note>
    </>
  );
}
