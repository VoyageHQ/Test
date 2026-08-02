"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { BarChart, StatTile } from "@/components/dashboard/charts";
import {
  Badge, Button, Card, Input, Menu, MenuItem, Modal, Note, Select, Switch, useToast,
} from "@/components/ui";
import { MoreHorizontal, Plus, Shield, Trash, Warning } from "@/components/icons";
import { randomId, seededRandom } from "@/lib/utils";

interface Rule {
  id: string;
  name: string;
  conditionType: string;
  operator: string;
  value: string;
  action: "deny" | "challenge" | "allow" | "log" | "rate_limit";
  enabled: boolean;
  hits: number;
}

const DEFAULT_RULES: Rule[] = [
  { id: "r1", name: "block-known-scrapers", conditionType: "user_agent", operator: "contains", value: "scrapy", action: "deny", enabled: true, hits: 18_402 },
  { id: "r2", name: "rate-limit-checkout", conditionType: "path", operator: "starts_with", value: "/api/checkout", action: "rate_limit", enabled: true, hits: 4_128 },
  { id: "r3", name: "challenge-non-oecd-admin", conditionType: "path", operator: "starts_with", value: "/admin", action: "challenge", enabled: true, hits: 902 },
  { id: "r4", name: "allow-partner-asn", conditionType: "ip_address", operator: "equals", value: "203.0.113.0/24", action: "allow", enabled: false, hits: 0 },
];

const ACTION_META: Record<Rule["action"], { label: string; variant: "red-subtle" | "amber-subtle" | "green-subtle" | "gray-subtle" | "blue-subtle" }> = {
  deny: { label: "Deny", variant: "red-subtle" },
  challenge: { label: "Challenge", variant: "amber-subtle" },
  allow: { label: "Allow", variant: "green-subtle" },
  log: { label: "Log", variant: "gray-subtle" },
  rate_limit: { label: "Rate Limit", variant: "blue-subtle" },
};

export default function FirewallPage() {
  const project = useProjectParam();
  const store = useStore();
  const { toast } = useToast();

  const [rules, setRules] = useState<Rule[]>(DEFAULT_RULES);
  const [attackMode, setAttackMode] = useState(false);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({
    name: "",
    conditionType: "path",
    operator: "starts_with",
    value: "",
    action: "deny" as Rule["action"],
  });

  if (!project) return <ProjectNotFound />;

  const rand = seededRandom(project.id.length * 7919);
  const traffic = Array.from({ length: 24 }, (_, i) => ({
    label: `${String(i).padStart(2, "0")}:00`,
    value: Math.floor(400 + rand() * 3800),
  }));

  const totalBlocked = rules.filter((r) => r.enabled).reduce((s, r) => s + r.hits, 0);

  const addRule = () => {
    if (!draft.name.trim() || !draft.value.trim()) return;
    setRules((r) => [
      { id: randomId(8), ...draft, name: draft.name.trim(), value: draft.value.trim(), enabled: true, hits: 0 },
      ...r,
    ]);
    toast({ message: `Rule "${draft.name}" created`, type: "success" });
    setDraft({ name: "", conditionType: "path", operator: "starts_with", value: "", action: "deny" });
    setAdding(false);
  };

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-1 text-gray-1000">Firewall</h1>
          <p className="mt-1 text-sm text-gray-900">
            Edge rules evaluated before a request reaches your functions
          </p>
        </div>
        <Button prefix={<Plus size={14} />} onClick={() => setAdding(true)}>
          New Rule
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Requests Blocked" value={totalBlocked.toLocaleString()} hint="last 30 days" />
        <StatTile label="Active Rules" value={String(rules.filter((r) => r.enabled).length)} hint={`${rules.length} total`} />
        <StatTile label="DDoS Attacks Mitigated" value="3" hint="automatically, no config" />
        <StatTile label="Bot Traffic" value="14.2%" hint="of total requests" />
      </div>

      {/* Attack challenge mode */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-gray-1000">
              <Shield size={20} />
            </span>
            <div>
              <p className="text-sm font-medium text-gray-1000">Attack Challenge Mode</p>
              <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-gray-900">
                Puts every visitor through a lightweight proof-of-work challenge. Real browsers pass
                transparently. Use this while an incident is in progress.
              </p>
            </div>
          </div>
          <Switch
            checked={attackMode}
            onCheckedChange={(v) => {
              setAttackMode(v);
              toast({
                message: v ? "Attack Challenge Mode enabled" : "Attack Challenge Mode disabled",
                type: v ? "success" : "default",
              });
            }}
            label="Attack Challenge Mode"
          />
        </div>
        {attackMode && (
          <div className="border-t border-gray-400 px-5 py-4">
            <Note type="warning" title="Challenge mode is active">
              Every request to {project.name} is being challenged. Legitimate traffic may see a brief
              interstitial. Disable this once the incident is over.
            </Note>
          </div>
        )}
      </Card>

      {/* Traffic */}
      <Card className="mb-6">
        <div className="border-b border-gray-400 px-5 py-3.5">
          <h2 className="text-sm font-medium text-gray-1000">Traffic, last 24 hours</h2>
        </div>
        <div className="p-5">
          <BarChart data={traffic} height={180} />
        </div>
      </Card>

      {/* Managed protections */}
      <Card className="mb-6">
        <div className="border-b border-gray-400 px-5 py-3.5">
          <h2 className="text-sm font-medium text-gray-1000">Managed Protections</h2>
        </div>
        <div className="divide-y divide-gray-300">
          <Toggle
            label="Platform DDoS Mitigation"
            description="Always-on volumetric and protocol attack mitigation. Cannot be disabled."
            checked
            disabled
          />
          <Toggle
            label="Web Application Firewall"
            description="Inspects requests at the edge and applies your custom rules."
            checked={project.settings.firewall}
            onChange={(v) => store.updateProjectSettings(project.id, { firewall: v })}
          />
          <Toggle
            label="Bot Protection (BotID)"
            description="Invisible bot detection that never shows a CAPTCHA to real visitors."
            checked={project.settings.botProtection}
            onChange={(v) => store.updateProjectSettings(project.id, { botProtection: v })}
          />
        </div>
      </Card>

      {/* Custom rules */}
      <Card>
        <div className="flex items-center justify-between border-b border-gray-400 px-5 py-3.5">
          <h2 className="text-sm font-medium text-gray-1000">Custom Rules</h2>
          <span className="text-xs text-gray-700">{rules.length} of 40 used</span>
        </div>

        {rules.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <Warning size={26} className="mb-4 text-gray-700" />
            <p className="text-sm text-gray-900">No custom rules yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-300">
            {rules.map((rule) => (
              <div key={rule.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm font-medium text-gray-1000">
                    {rule.name}
                    <Badge variant={ACTION_META[rule.action].variant}>
                      {ACTION_META[rule.action].label}
                    </Badge>
                    {!rule.enabled && <Badge variant="gray-subtle">Disabled</Badge>}
                  </p>
                  <p className="mt-1 font-mono text-xs text-gray-900">
                    {rule.conditionType} {rule.operator.replace(/_/g, " ")} &ldquo;{rule.value}&rdquo;
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm tabular-nums text-gray-1000">{rule.hits.toLocaleString()}</p>
                  <p className="text-xs text-gray-700">matches</p>
                </div>

                <Switch
                  checked={rule.enabled}
                  onCheckedChange={(v) =>
                    setRules((rs) => rs.map((r) => (r.id === rule.id ? { ...r, enabled: v } : r)))
                  }
                  label={`Toggle ${rule.name}`}
                />

                <Menu
                  align="end"
                  trigger={
                    <button
                      className="rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
                      aria-label="Rule actions"
                    >
                      <MoreHorizontal size={15} />
                    </button>
                  }
                >
                  <>
                    <MenuItem
                      onClick={() =>
                        setRules((rs) =>
                          rs.map((r) => (r.id === rule.id ? { ...r, enabled: !r.enabled } : r))
                        )
                      }
                    >
                      {rule.enabled ? "Disable Rule" : "Enable Rule"}
                    </MenuItem>
                    <MenuItem
                      danger
                      icon={<Trash size={15} />}
                      onClick={() => {
                        setRules((rs) => rs.filter((r) => r.id !== rule.id));
                        toast({ message: `Deleted "${rule.name}"` });
                      }}
                    >
                      Delete Rule
                    </MenuItem>
                  </>
                </Menu>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* New rule modal */}
      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="New Firewall Rule"
        description="Rules propagate to every edge region within seconds. No redeployment required."
        width={540}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button onClick={addRule} disabled={!draft.name.trim() || !draft.value.trim()}>
              Create Rule
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Rule Name"
            placeholder="block-scrapers"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            autoFocus
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Condition"
              value={draft.conditionType}
              onChange={(e) => setDraft({ ...draft, conditionType: e.target.value })}
            >
              <option value="path">Request Path</option>
              <option value="host">Host</option>
              <option value="ip_address">IP Address</option>
              <option value="user_agent">User Agent</option>
              <option value="geo_country">Country</option>
              <option value="header">Header</option>
              <option value="query">Query Parameter</option>
              <option value="ja4_digest">JA4 Fingerprint</option>
            </Select>

            <Select
              label="Operator"
              value={draft.operator}
              onChange={(e) => setDraft({ ...draft, operator: e.target.value })}
            >
              <option value="equals">equals</option>
              <option value="not_equals">does not equal</option>
              <option value="contains">contains</option>
              <option value="starts_with">starts with</option>
              <option value="ends_with">ends with</option>
              <option value="matches">matches regex</option>
            </Select>
          </div>

          <Input
            label="Value"
            placeholder="/api/checkout"
            value={draft.value}
            onChange={(e) => setDraft({ ...draft, value: e.target.value })}
          />

          <Select
            label="Action"
            value={draft.action}
            onChange={(e) => setDraft({ ...draft, action: e.target.value as Rule["action"] })}
          >
            <option value="deny">Deny</option>
            <option value="challenge">Challenge</option>
            <option value="rate_limit">Rate Limit</option>
            <option value="allow">Allow</option>
            <option value="log">Log only</option>
          </Select>
        </div>
      </Modal>
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange?: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-6 px-5 py-4">
      <div>
        <p className="text-sm font-medium text-gray-1000">{label}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-gray-900">{description}</p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onChange ?? (() => {})}
        disabled={disabled}
        label={label}
      />
    </div>
  );
}
