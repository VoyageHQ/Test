"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import type { TeamMember } from "@/lib/data/types";
import { SettingsRow, SettingsSection } from "@/components/dashboard/settings";
import {
  Avatar, Badge, Button, CopyButton, Input, Menu, MenuDivider, MenuItem, Modal,
  Note, Select, Switch, Tabs, useToast,
} from "@/components/ui";
import { CreditCard, MoreHorizontal, Plus, Shield, Trash, Users } from "@/components/icons";
import { formatDate, isValidEmail, slugify } from "@/lib/utils";

const ROLES: TeamMember["role"][] = ["Owner", "Member", "Developer", "Billing", "Viewer", "Contributor"];

export default function TeamSettingsPage() {
  const store = useStore();
  const router = useRouter();
  const { toast } = useToast();
  const team = store.currentTeam;

  const [tab, setTab] = useState("general");
  const [name, setName] = useState(team.name);
  const [slug, setSlug] = useState(team.slug);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamMember["role"]>("Member");
  const [inviteError, setInviteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [confirmName, setConfirmName] = useState("");
  const [saml, setSaml] = useState(team.plan === "enterprise");
  const [scim, setScim] = useState(false);
  const [auditLogs, setAuditLogs] = useState(team.plan === "enterprise");

  const invite = () => {
    if (!isValidEmail(inviteEmail)) {
      setInviteError("Enter a valid email address.");
      return;
    }
    if (team.members.some((m) => m.email === inviteEmail)) {
      setInviteError("That person is already on the team.");
      return;
    }
    setInviteError("");
    store.inviteMember(team.id, inviteEmail, inviteRole);
    toast({ message: `Invited ${inviteEmail}`, type: "success" });
    setInviteEmail("");
  };

  const seatCount = team.members.filter((m) => m.role !== "Viewer").length;

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-heading-1 text-gray-1000">Team Settings</h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-gray-900">
          {team.name}
          <Badge
            variant={
              team.plan === "enterprise" ? "purple-subtle" : team.plan === "pro" ? "blue-subtle" : "gray-subtle"
            }
          >
            {team.plan === "hobby" ? "Hobby" : team.plan === "pro" ? "Pro" : "Enterprise"}
          </Badge>
        </p>
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        className="mb-6"
        tabs={[
          { id: "general", label: "General" },
          { id: "members", label: "Members", count: team.members.length },
          { id: "billing", label: "Billing" },
          { id: "security", label: "Security" },
        ]}
      />

      <div className="flex flex-col gap-6">
        {tab === "general" && (
          <>
            <SettingsSection
              title="Team Name"
              description="Displayed on your dashboard and in the team switcher."
              footer={
                <Button
                  disabled={name === team.name || !name.trim()}
                  onClick={() => {
                    store.updateTeam(team.id, { name: name.trim() });
                    toast({ message: "Team name updated", type: "success" });
                  }}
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
              title="Team URL"
              description="Used in dashboard URLs and as the scope for the Vercel CLI."
              footerNote="Lowercase letters, numbers, and hyphens only."
              footer={
                <Button
                  disabled={slugify(slug) === team.slug || !slug.trim()}
                  onClick={() => {
                    store.updateTeam(team.id, { slug: slugify(slug) });
                    toast({ message: "Team URL updated", type: "success" });
                  }}
                >
                  Save
                </Button>
              }
            >
              <div className="max-w-md">
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  prefix={<span className="text-[13px]">vercel.com/</span>}
                />
              </div>
            </SettingsSection>

            <SettingsSection
              title="Team ID"
              description="Pass this to the REST API and to vercel --scope."
            >
              <div className="flex max-w-md items-center gap-2 rounded-lg border border-gray-400 bg-background-200 px-3 py-2.5">
                <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-gray-1000">
                  {team.id}
                </code>
                <CopyButton value={team.id} label="team ID" />
              </div>
              <p className="mt-3 text-xs text-gray-700">Created {formatDate(team.createdAt)}</p>
            </SettingsSection>

            {!team.personal && (
              <SettingsSection
                danger
                title="Delete Team"
                description="Permanently removes this team, its projects, and its deployments."
                footerNote="This action is irreversible."
                footer={
                  <Button
                    variant="error"
                    onClick={() => {
                      setDeleting(true);
                      setConfirmName("");
                    }}
                  >
                    Delete Team
                  </Button>
                }
              />
            )}
          </>
        )}

        {tab === "members" && (
          <>
            <SettingsSection
              title="Invite Members"
              description="Invited members receive an email with a link to join this team. Viewer seats are free."
              footerNote={`${seatCount} billable seat${seatCount === 1 ? "" : "s"} · Viewers are free`}
            >
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  placeholder="teammate@company.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && invite()}
                  error={inviteError}
                />
                <Select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as TeamMember["role"])}
                  className="sm:w-44"
                >
                  {ROLES.filter((r) => r !== "Owner").map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </Select>
                <Button onClick={invite} prefix={<Plus size={14} />}>
                  Invite
                </Button>
              </div>
            </SettingsSection>

            <div className="overflow-hidden rounded-xl border border-gray-400 bg-background-100">
              <div className="flex items-center justify-between border-b border-gray-400 px-5 py-3.5">
                <h2 className="flex items-center gap-2 text-sm font-medium text-gray-1000">
                  <Users size={15} /> {team.members.length} member
                  {team.members.length === 1 ? "" : "s"}
                </h2>
              </div>

              <div className="divide-y divide-gray-300">
                {team.members.map((member) => (
                  <div key={member.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                    <Avatar name={member.name} size={32} />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-1000">{member.name}</p>
                      <p className="truncate text-xs text-gray-700">{member.email}</p>
                    </div>

                    <span className="hidden text-xs text-gray-700 sm:block">
                      Joined {formatDate(member.joinedAt)}
                    </span>

                    <Select
                      value={member.role}
                      selectSize="small"
                      className="w-auto min-w-[130px]"
                      disabled={member.role === "Owner"}
                      onChange={(e) => {
                        store.updateMemberRole(
                          team.id,
                          member.id,
                          e.target.value as TeamMember["role"]
                        );
                        toast({ message: `${member.name} is now a ${e.target.value}` });
                      }}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </Select>

                    <Menu
                      align="end"
                      trigger={
                        <button
                          className="rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000 disabled:opacity-40"
                          aria-label="Member actions"
                          disabled={member.role === "Owner"}
                        >
                          <MoreHorizontal size={15} />
                        </button>
                      }
                    >
                      <>
                        <MenuItem>Resend Invitation</MenuItem>
                        <MenuDivider />
                        <MenuItem
                          danger
                          icon={<Trash size={15} />}
                          onClick={() => {
                            store.removeMember(team.id, member.id);
                            toast({ message: `Removed ${member.name}` });
                          }}
                        >
                          Remove from Team
                        </MenuItem>
                      </>
                    </Menu>
                  </div>
                ))}
              </div>
            </div>

            <Note type="info">
              Roles map to Vercel&rsquo;s RBAC model: Owners manage billing and members, Members
              manage projects, Developers deploy but cannot change team settings, Billing sees
              invoices only, and Viewers have read-only access.
            </Note>
          </>
        )}

        {tab === "billing" && (
          <>
            <SettingsSection
              title="Plan"
              description="Your current plan determines included usage, concurrency, and support level."
              footerNote={`${seatCount} billable seat${seatCount === 1 ? "" : "s"} at $20/month each`}
              footer={
                <div className="flex gap-2">
                  <Button href="/pricing" variant="secondary">
                    Compare Plans
                  </Button>
                  <Button href="/dashboard/team/usage" prefix={<CreditCard size={14} />}>
                    View Usage
                  </Button>
                </div>
              }
            >
              <div className="flex items-center gap-3 rounded-lg border border-gray-400 bg-background-200 px-4 py-3.5">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-1000">
                    {team.plan === "hobby" ? "Hobby" : team.plan === "pro" ? "Pro" : "Enterprise"}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-700">
                    {team.plan === "hobby"
                      ? "Free forever · non-commercial use"
                      : team.plan === "pro"
                        ? "$20 per user/month + additional usage"
                        : "Custom annual contract"}
                  </p>
                </div>
                <Badge variant="green-subtle">Active</Badge>
              </div>
            </SettingsSection>

            <SettingsSection
              title="Payment Method"
              description="Charged at the end of each billing cycle."
              footer={
                <Button
                  variant="secondary"
                  onClick={() => toast({ message: "Payment methods are simulated in this replica" })}
                >
                  Update Card
                </Button>
              }
            >
              <div className="flex max-w-md items-center gap-3 rounded-lg border border-gray-400 bg-background-200 px-4 py-3">
                <CreditCard size={18} className="text-gray-700" />
                <span className="flex-1 font-mono text-[13px] text-gray-1000">
                  •••• •••• •••• 4242
                </span>
                <span className="text-xs text-gray-700">Expires 04/29</span>
              </div>
            </SettingsSection>

            <SettingsSection
              title="Invoices"
              description="Download past invoices for your records."
            >
              <div className="overflow-hidden rounded-lg border border-gray-400">
                {[0, 1, 2].map((i) => {
                  const d = new Date();
                  d.setMonth(d.getMonth() - i - 1);
                  return (
                    <div
                      key={i}
                      className={`flex items-center justify-between gap-4 px-4 py-3 ${
                        i > 0 ? "border-t border-gray-300" : ""
                      }`}
                    >
                      <span className="text-[13px] text-gray-1000">
                        {d.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                      </span>
                      <span className="text-[13px] tabular-nums text-gray-900">
                        ${(seatCount * 20 + 40 + i * 12).toFixed(2)}
                      </span>
                      <Badge variant="green-subtle">Paid</Badge>
                      <button className="text-[13px] text-gray-1000 underline underline-offset-4">
                        Download
                      </button>
                    </div>
                  );
                })}
              </div>
            </SettingsSection>
          </>
        )}

        {tab === "security" && (
          <>
            <SettingsSection
              title="Single Sign-On"
              description="Require team members to authenticate through your identity provider."
              footerNote={
                team.plan === "enterprise" ? (
                  <span className="flex items-center gap-1.5">
                    <Shield size={13} /> Included with Enterprise
                  </span>
                ) : (
                  "SAML SSO requires an Enterprise plan."
                )
              }
            >
              <div>
                <SettingsRow
                  label="SAML Single Sign-On"
                  description="Members sign in through Okta, Microsoft Entra ID, or any SAML 2.0 provider."
                >
                  <Switch
                    checked={saml}
                    onCheckedChange={(v) => {
                      setSaml(v);
                      toast({ message: v ? "SAML SSO enabled" : "SAML SSO disabled" });
                    }}
                    disabled={team.plan !== "enterprise"}
                    label="SAML SSO"
                  />
                </SettingsRow>

                <SettingsRow
                  label="SCIM Directory Sync"
                  description="Provision and deprovision team members automatically from your directory."
                >
                  <Switch
                    checked={scim}
                    onCheckedChange={(v) => {
                      setScim(v);
                      toast({ message: v ? "SCIM enabled" : "SCIM disabled" });
                    }}
                    disabled={team.plan !== "enterprise"}
                    label="SCIM"
                  />
                </SettingsRow>

                <SettingsRow
                  label="Audit Logs"
                  description="Record every action taken on this team, retained for 90 days and exportable."
                >
                  <Switch
                    checked={auditLogs}
                    onCheckedChange={(v) => {
                      setAuditLogs(v);
                      toast({ message: v ? "Audit logs enabled" : "Audit logs disabled" });
                    }}
                    disabled={team.plan !== "enterprise"}
                    label="Audit logs"
                  />
                </SettingsRow>
              </div>
            </SettingsSection>

            <SettingsSection
              title="Two-Factor Authentication"
              description="Require all members to enable 2FA before accessing this team."
              footer={
                <Button
                  variant="secondary"
                  onClick={() => toast({ message: "2FA enforcement updated", type: "success" })}
                >
                  Require 2FA
                </Button>
              }
            >
              <Note type="warning">
                Enabling this signs out any member who has not yet configured a second factor.
              </Note>
            </SettingsSection>
          </>
        )}
      </div>

      <Modal
        open={deleting}
        onClose={() => setDeleting(false)}
        title="Delete Team"
        description={`This permanently deletes ${team.name}, its projects, and its deployments.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(false)}>
              Cancel
            </Button>
            <Button
              variant="error"
              disabled={confirmName !== team.name}
              onClick={() => {
                toast({ message: "Team deletion is disabled in this replica", type: "error" });
                setDeleting(false);
                router.push("/dashboard");
              }}
            >
              Delete Team
            </Button>
          </>
        }
      >
        <Input
          label={`Type "${team.name}" to confirm`}
          value={confirmName}
          onChange={(e) => setConfirmName(e.target.value)}
          autoFocus
        />
      </Modal>
    </div>
  );
}
