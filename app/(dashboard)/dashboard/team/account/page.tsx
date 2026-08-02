"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { useTheme } from "@/components/theme";
import { SettingsRow, SettingsSection } from "@/components/dashboard/settings";
import {
  Avatar, Badge, Button, CopyButton, Input, Note, Select, Switch, useToast,
} from "@/components/ui";
import { Key, Trash } from "@/components/icons";
import { formatDate, randomId } from "@/lib/utils";

interface Token {
  id: string;
  name: string;
  scope: string;
  createdAt: number;
  lastUsed: number | null;
  value: string;
}

export default function AccountSettingsPage() {
  const store = useStore();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [name, setName] = useState(store.user.name);
  const [username, setUsername] = useState(store.user.username);
  const [email] = useState(store.user.email);
  const [tokens, setTokens] = useState<Token[]>([
    {
      id: "tok_1",
      name: "CI deploy token",
      scope: "Full Account",
      createdAt: Date.now() - 62 * 86_400_000,
      lastUsed: Date.now() - 3 * 3_600_000,
      value: `vercel_${randomId(28)}`,
    },
  ]);
  const [tokenName, setTokenName] = useState("");
  const [tokenScope, setTokenScope] = useState("Full Account");
  const [newToken, setNewToken] = useState<string | null>(null);

  const [emailDeploys, setEmailDeploys] = useState(true);
  const [emailFailures, setEmailFailures] = useState(true);
  const [emailComments, setEmailComments] = useState(false);
  const [emailMarketing, setEmailMarketing] = useState(false);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-heading-1 text-gray-1000">Account Settings</h1>
        <p className="mt-1 text-sm text-gray-900">Manage your personal profile and preferences</p>
      </div>

      <div className="flex flex-col gap-6">
        <SettingsSection
          title="Avatar"
          description="Your avatar is generated from your name. Upload a custom image to replace it."
          footerNote="Recommended size: 256×256px"
          footer={
            <Button
              variant="secondary"
              onClick={() => toast({ message: "Avatar uploads are simulated in this replica" })}
            >
              Upload
            </Button>
          }
        >
          <Avatar name={store.user.name} size={64} />
        </SettingsSection>

        <SettingsSection
          title="Display Name"
          description="Shown on deployments you create and in your team's activity feed."
          footer={
            <Button
              disabled={!name.trim() || name === store.user.name}
              onClick={() => toast({ message: "Display name updated", type: "success" })}
            >
              Save
            </Button>
          }
        >
          <div className="max-w-md">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        </SettingsSection>

        <SettingsSection
          title="Username"
          description="Your personal scope for the Vercel CLI and the URL of your personal account."
          footer={
            <Button
              disabled={!username.trim() || username === store.user.username}
              onClick={() => toast({ message: "Username updated", type: "success" })}
            >
              Save
            </Button>
          }
        >
          <div className="max-w-md">
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              prefix={<span className="text-[13px]">vercel.com/</span>}
            />
          </div>
        </SettingsSection>

        <SettingsSection
          title="Email"
          description="Used for sign-in, billing receipts, and deployment notifications."
          footerNote="Changing your email requires re-verification."
        >
          <div className="flex max-w-md items-center gap-3 rounded-lg border border-gray-400 bg-background-200 px-3 py-2.5">
            <span className="min-w-0 flex-1 truncate text-[13px] text-gray-1000">{email}</span>
            <Badge variant="green-subtle">Verified</Badge>
          </div>
        </SettingsSection>

        <SettingsSection
          title="Appearance"
          description="Choose how the dashboard looks. System follows your operating system setting."
        >
          <div className="max-w-xs">
            <Select
              value={theme}
              onChange={(e) => setTheme(e.target.value as "light" | "dark" | "system")}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </Select>
          </div>
        </SettingsSection>

        <SettingsSection
          title="Email Notifications"
          description="Choose which events send you email."
        >
          <div>
            <SettingsRow label="Deployment succeeded" description="When a production deployment goes live.">
              <Switch checked={emailDeploys} onCheckedChange={setEmailDeploys} label="Deployment succeeded" />
            </SettingsRow>
            <SettingsRow label="Deployment failed" description="When a build fails on any environment.">
              <Switch checked={emailFailures} onCheckedChange={setEmailFailures} label="Deployment failed" />
            </SettingsRow>
            <SettingsRow label="Comments" description="When someone comments on a preview deployment.">
              <Switch checked={emailComments} onCheckedChange={setEmailComments} label="Comments" />
            </SettingsRow>
            <SettingsRow label="Product updates" description="Occasional news about new Vercel features.">
              <Switch checked={emailMarketing} onCheckedChange={setEmailMarketing} label="Product updates" />
            </SettingsRow>
          </div>
        </SettingsSection>

        <SettingsSection
          title="Access Tokens"
          description="Tokens authenticate the Vercel CLI and REST API on your behalf. Treat them like passwords."
          footerNote="Tokens are shown once at creation and cannot be retrieved later."
        >
          <div className="flex flex-col gap-4">
            {tokens.length > 0 && (
              <div className="overflow-hidden rounded-lg border border-gray-400">
                {tokens.map((t, i) => (
                  <div
                    key={t.id}
                    className={`flex flex-wrap items-center gap-3 px-4 py-3 ${
                      i > 0 ? "border-t border-gray-300" : ""
                    }`}
                  >
                    <Key size={15} className="shrink-0 text-gray-700" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-gray-1000">{t.name}</p>
                      <p className="text-xs text-gray-700">
                        {t.scope} · Created {formatDate(t.createdAt)} ·{" "}
                        {t.lastUsed ? `Last used ${formatDate(t.lastUsed)}` : "Never used"}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setTokens((cur) => cur.filter((x) => x.id !== t.id));
                        toast({ message: `Revoked "${t.name}"` });
                      }}
                      className="rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-red-900"
                      aria-label="Revoke token"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {newToken && (
              <Note type="success" title="Token created — copy it now">
                <div className="mt-2 flex items-center gap-2 rounded border border-green-400 bg-background-100 px-3 py-2">
                  <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-gray-1000">
                    {newToken}
                  </code>
                  <CopyButton value={newToken} label="token" />
                </div>
              </Note>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                placeholder="Token name"
                value={tokenName}
                onChange={(e) => setTokenName(e.target.value)}
              />
              <Select
                value={tokenScope}
                onChange={(e) => setTokenScope(e.target.value)}
                className="sm:w-52"
              >
                <option value="Full Account">Full Account</option>
                {store.teams.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </Select>
              <Button
                disabled={!tokenName.trim()}
                onClick={() => {
                  const value = `vercel_${randomId(28)}`;
                  setTokens((cur) => [
                    {
                      id: randomId(8),
                      name: tokenName.trim(),
                      scope: tokenScope,
                      createdAt: Date.now(),
                      lastUsed: null,
                      value,
                    },
                    ...cur,
                  ]);
                  setNewToken(value);
                  setTokenName("");
                  toast({ message: "Access token created", type: "success" });
                }}
              >
                Create
              </Button>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection
          danger
          title="Delete Account"
          description="Permanently deletes your account and every team where you are the sole owner."
          footerNote="This action is irreversible."
          footer={
            <Button
              variant="error"
              onClick={() =>
                toast({ message: "Account deletion is disabled in this replica", type: "error" })
              }
            >
              Delete Account
            </Button>
          }
        />

        <SettingsSection
          title="Local Demo Data"
          description="This replica keeps its dashboard state in your browser's local storage. Resetting restores the seeded projects, deployments, and teams."
          footerNote="Nothing leaves your machine."
          footer={
            <Button
              variant="secondary"
              onClick={() => {
                store.resetAll();
                toast({ message: "Demo data reset", type: "success" });
              }}
            >
              Reset Demo Data
            </Button>
          }
        />
      </div>
    </div>
  );
}
