"use client";

import { useStore } from "@/lib/store";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { SettingsRow, SettingsSection } from "@/components/dashboard/settings";
import { Badge, Button, Note, Switch, useToast } from "@/components/ui";

export default function SecuritySettingsPage() {
  const project = useProjectParam();
  const store = useStore();
  const { toast } = useToast();

  if (!project) return <ProjectNotFound />;

  const set = (key: keyof typeof project.settings, label: string) => (v: boolean) => {
    store.updateProjectSettings(project.id, { [key]: v });
    toast({ message: `${label} ${v ? "enabled" : "disabled"}` });
  };

  return (
    <>
      <SettingsSection
        title="Platform Protections"
        description="Always-on protections applied to every deployment at the edge, before requests reach your application."
      >
        <div>
          <SettingsRow
            label="DDoS Mitigation"
            description="Volumetric and protocol attack mitigation across all 119 edge regions. Included on every plan and cannot be disabled."
          >
            <Badge variant="green-subtle">Always on</Badge>
          </SettingsRow>

          <SettingsRow
            label="Automatic TLS"
            description="Certificates are issued and renewed automatically for every domain assigned to this project."
          >
            <Badge variant="green-subtle">Always on</Badge>
          </SettingsRow>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Web Application Firewall"
        description="Inspects every request at the edge and applies the custom rules configured on the Firewall tab."
        footerNote="Manage rules from the project's Firewall tab."
        footer={
          <Button href={`/dashboard/${project.name}/firewall`} variant="secondary">
            Configure Rules
          </Button>
        }
      >
        <div>
          <SettingsRow
            label="Enable WAF"
            description="Custom rules, rate limiting, and Attack Challenge Mode."
          >
            <Switch
              checked={project.settings.firewall}
              onCheckedChange={set("firewall", "Web Application Firewall")}
              label="WAF"
            />
          </SettingsRow>

          <SettingsRow
            label="Bot Protection (BotID)"
            description="Invisible bot detection using TLS fingerprints, header ordering, and timing signals. Real visitors never see a challenge."
          >
            <Switch
              checked={project.settings.botProtection}
              onCheckedChange={set("botProtection", "Bot Protection")}
              label="BotID"
            />
          </SettingsRow>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Build Environment"
        description="Controls what Vercel exposes to your build and runtime environments."
      >
        <div>
          <SettingsRow
            label="Automatically expose System Environment Variables"
            description="Adds VERCEL_ENV, VERCEL_URL, VERCEL_REGION, and the VERCEL_GIT_* family to every build and function."
          >
            <Switch
              checked={project.settings.autoExposeSystemEnvVars}
              onCheckedChange={set("autoExposeSystemEnvVars", "System environment variables")}
              label="System env vars"
            />
          </SettingsRow>

          <SettingsRow
            label="Skew Protection"
            description="Keeps a client pinned to the deployment version it was served, preventing version mismatch errors."
          >
            <Switch
              checked={project.settings.skewProtection}
              onCheckedChange={set("skewProtection", "Skew Protection")}
              label="Skew Protection"
            />
          </SettingsRow>
        </div>
      </SettingsSection>

      <Note type="info">
        Team-wide security controls — SAML SSO, SCIM directory sync, and audit logs — are configured
        in team settings on Enterprise plans.
      </Note>
    </>
  );
}
