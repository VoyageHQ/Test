"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { SettingsRow, SettingsSection } from "@/components/dashboard/settings";
import { Badge, Button, Input, Note, Select, Switch, useToast } from "@/components/ui";
import { Lock, Shield } from "@/components/icons";

export default function DeploymentProtectionPage() {
  const project = useProjectParam();
  const store = useStore();
  const { toast } = useToast();

  const [scope, setScope] = useState("preview");
  const [password, setPassword] = useState("");
  const [passport, setPassport] = useState(false);
  const [provider, setProvider] = useState("okta");
  const [bypassEnabled, setBypassEnabled] = useState(true);

  if (!project) return <ProjectNotFound />;

  return (
    <>
      <SettingsSection
        title="Vercel Authentication"
        description="Requires a Vercel account with access to this team before a deployment can be viewed. Access is checked at the edge, so unauthorized requests never reach your functions."
        footerNote="Production deployments on custom domains are never protected by this setting."
      >
        <div>
          <SettingsRow
            label="Enable Vercel Authentication"
            description="Recommended for preview deployments that contain unreleased work."
          >
            <Switch
              checked={project.settings.vercelAuthentication}
              onCheckedChange={(v) => {
                store.updateProjectSettings(project.id, { vercelAuthentication: v });
                toast({ message: v ? "Vercel Authentication enabled" : "Vercel Authentication disabled" });
              }}
              label="Vercel Authentication"
            />
          </SettingsRow>

          {project.settings.vercelAuthentication && (
            <div className="max-w-md pt-4">
              <Select label="Protected Deployments" value={scope} onChange={(e) => setScope(e.target.value)}>
                <option value="preview">Preview deployments only</option>
                <option value="all">All deployments</option>
                <option value="standard">Standard protection (preview + generated production URLs)</option>
              </Select>
            </div>
          )}
        </div>
      </SettingsSection>

      <SettingsSection
        title="Password Protection"
        description="Require a shared password before any protected deployment can be viewed. Useful for sharing work with people who do not have a Vercel account."
        footer={
          <Button
            disabled={project.settings.passwordProtection && !password}
            onClick={() => {
              store.updateProjectSettings(project.id, {
                passwordProtection: !project.settings.passwordProtection,
              });
              toast({
                message: project.settings.passwordProtection
                  ? "Password protection removed"
                  : "Password protection enabled",
                type: "success",
              });
              setPassword("");
            }}
          >
            {project.settings.passwordProtection ? "Remove Password" : "Set Password"}
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Lock size={15} className="text-gray-700" />
            <span className="text-sm text-gray-900">
              {project.settings.passwordProtection ? "Password is set" : "No password set"}
            </span>
            {project.settings.passwordProtection && <Badge variant="green-subtle">Active</Badge>}
          </div>

          {!project.settings.passwordProtection && (
            <div className="max-w-md">
              <Input
                type="password"
                label="Password"
                placeholder="Enter a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                hint="Anyone with this password can view protected deployments."
              />
            </div>
          )}
        </div>
      </SettingsSection>

      <SettingsSection
        title="Vercel Passport"
        description="Put your own identity provider in front of any deployment. Supports Okta, Microsoft Entra ID, Google Workspace, and any OIDC-compliant provider — no application code required."
        footerNote={
          <span className="flex items-center gap-1.5">
            <Shield size={13} /> Available on Pro and Enterprise
          </span>
        }
      >
        <div>
          <SettingsRow
            label="Enable Passport"
            description="Access decisions are evaluated at the edge before your application runs."
          >
            <Switch
              checked={passport}
              onCheckedChange={(v) => {
                setPassport(v);
                toast({ message: v ? "Passport enabled" : "Passport disabled" });
              }}
              label="Passport"
            />
          </SettingsRow>

          {passport && (
            <div className="max-w-md pt-4">
              <Select
                label="Identity Provider"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              >
                <option value="okta">Okta</option>
                <option value="entra">Microsoft Entra ID</option>
                <option value="google">Google Workspace</option>
                <option value="oidc">Generic OIDC</option>
              </Select>
            </div>
          )}
        </div>
      </SettingsSection>

      <SettingsSection
        title="Protection Bypass for Automation"
        description="A secret that lets CI systems and end-to-end tests reach protected deployments without a browser sign-in."
        footerNote="Send the secret as the x-vercel-protection-bypass header."
        footer={
          <Button
            variant="secondary"
            onClick={() => toast({ message: "Bypass secret regenerated", type: "success" })}
          >
            Regenerate Secret
          </Button>
        }
      >
        <SettingsRow
          label="Enable automation bypass"
          description="Required for Playwright, Cypress, and Lighthouse runs against preview deployments."
        >
          <Switch checked={bypassEnabled} onCheckedChange={setBypassEnabled} label="Automation bypass" />
        </SettingsRow>
      </SettingsSection>

      <Note type="warning">
        Deployment protection applies to generated deployment URLs. A production custom domain is
        public by design — use Passport or the firewall to restrict it.
      </Note>
    </>
  );
}
