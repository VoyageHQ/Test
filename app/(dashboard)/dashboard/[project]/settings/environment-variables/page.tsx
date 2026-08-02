"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import type { EnvTarget, EnvVar } from "@/lib/data/types";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { SettingsSection } from "@/components/dashboard/settings";
import {
  Badge, Button, Checkbox, CopyButton, Input, Menu, MenuDivider, MenuItem, Modal,
  Note, Select, Textarea, useToast,
} from "@/components/ui";
import { Eye, EyeOff, Key, MoreHorizontal, Plus, Trash } from "@/components/icons";
import { formatDate } from "@/lib/utils";

const TARGETS: EnvTarget[] = ["production", "preview", "development"];

export default function EnvironmentVariablesPage() {
  const project = useProjectParam();
  const store = useStore();
  const { toast } = useToast();

  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [type, setType] = useState<EnvVar["type"]>("plain");
  const [targets, setTargets] = useState<EnvTarget[]>([...TARGETS]);
  const [error, setError] = useState("");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState<EnvVar | null>(null);
  const [editValue, setEditValue] = useState("");
  const [filter, setFilter] = useState<"all" | EnvTarget>("all");

  if (!project) return <ProjectNotFound />;

  const visible = project.envVars.filter(
    (v) => filter === "all" || v.targets.includes(filter)
  );

  const add = () => {
    const name = key.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_");
    if (!name) {
      setError("Key is required.");
      return;
    }
    if (project.envVars.some((v) => v.key === name)) {
      setError("A variable with that key already exists.");
      return;
    }
    if (targets.length === 0) {
      setError("Select at least one environment.");
      return;
    }
    setError("");
    store.addEnvVar(project.id, { key: name, value, targets, type });
    toast({ message: `Added ${name}`, type: "success" });
    setKey("");
    setValue("");
    setTargets([...TARGETS]);
    setType("plain");
  };

  return (
    <>
      <SettingsSection
        title="Environment Variables"
        description="Variables are encrypted at rest and exposed to your builds and functions. Values for sensitive variables cannot be read back after they are saved."
        footerNote="Changes apply to the next deployment. Redeploy to pick them up immediately."
      >
        <div className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Key"
              placeholder="DATABASE_URL"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              error={error}
            />
            <Select
              label="Type"
              value={type}
              onChange={(e) => setType(e.target.value as EnvVar["type"])}
            >
              <option value="plain">Plain — readable after saving</option>
              <option value="sensitive">Sensitive — write only</option>
              <option value="secret">Secret — encrypted at rest</option>
            </Select>
          </div>

          <Textarea
            label="Value"
            rows={3}
            placeholder="postgres://user:password@host/db"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="font-mono"
          />

          <div>
            <p className="mb-2 text-sm font-medium text-gray-1000">Environments</p>
            <div className="flex flex-wrap gap-4">
              {TARGETS.map((t) => (
                <Checkbox
                  key={t}
                  checked={targets.includes(t)}
                  onCheckedChange={() =>
                    setTargets((cur) =>
                      cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]
                    )
                  }
                  label={<span className="capitalize">{t}</span>}
                />
              ))}
            </div>
          </div>

          <div>
            <Button onClick={add} prefix={<Plus size={14} />}>
              Add Variable
            </Button>
          </div>
        </div>
      </SettingsSection>

      <div className="overflow-hidden rounded-xl border border-gray-400 bg-background-100">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-400 px-5 py-3.5">
          <h2 className="text-sm font-medium text-gray-1000">
            {visible.length} variable{visible.length === 1 ? "" : "s"}
          </h2>
          <Select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            selectSize="small"
            className="w-auto min-w-[150px]"
          >
            <option value="all">All Environments</option>
            {TARGETS.map((t) => (
              <option key={t} value={t} className="capitalize">
                {t}
              </option>
            ))}
          </Select>
        </div>

        {visible.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <Key size={26} className="mb-4 text-gray-700" />
            <p className="text-sm text-gray-900">No environment variables yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-300">
            {visible.map((env) => (
              <div key={env.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[13px] font-medium text-gray-1000">
                      {env.key}
                    </span>
                    {env.type !== "plain" && (
                      <Badge variant={env.type === "secret" ? "purple-subtle" : "amber-subtle"}>
                        {env.type}
                      </Badge>
                    )}
                  </p>

                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="truncate font-mono text-xs text-gray-900">
                      {env.type === "sensitive"
                        ? "•".repeat(24)
                        : revealed[env.id]
                          ? env.value
                          : "•".repeat(Math.min(env.value.length, 32) || 8)}
                    </span>
                    {env.type !== "sensitive" && (
                      <>
                        <button
                          onClick={() => setRevealed((r) => ({ ...r, [env.id]: !r[env.id] }))}
                          className="rounded p-1 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
                          aria-label={revealed[env.id] ? "Hide value" : "Reveal value"}
                        >
                          {revealed[env.id] ? <EyeOff size={13} /> : <Eye size={13} />}
                        </button>
                        {revealed[env.id] && <CopyButton value={env.value} label="value" />}
                      </>
                    )}
                  </div>

                  {env.comment && (
                    <p className="mt-1.5 text-xs text-gray-700">{env.comment}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {env.targets.map((t) => (
                    <Badge key={t} variant="gray-subtle" className="capitalize">
                      {t}
                    </Badge>
                  ))}
                </div>

                <span className="hidden text-xs text-gray-700 lg:block">
                  {formatDate(env.updatedAt)}
                </span>

                <Menu
                  align="end"
                  trigger={
                    <button
                      className="rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
                      aria-label="Variable actions"
                    >
                      <MoreHorizontal size={15} />
                    </button>
                  }
                >
                  <>
                    <MenuItem
                      onClick={() => {
                        setEditing(env);
                        setEditValue(env.type === "sensitive" ? "" : env.value);
                      }}
                    >
                      Edit Value
                    </MenuItem>
                    <MenuDivider />
                    <MenuItem
                      danger
                      icon={<Trash size={15} />}
                      onClick={() => {
                        store.deleteEnvVar(project.id, env.id);
                        toast({ message: `Removed ${env.key}` });
                      }}
                    >
                      Remove
                    </MenuItem>
                  </>
                </Menu>
              </div>
            ))}
          </div>
        )}
      </div>

      <Note type="info">
        Variables prefixed with <code className="font-mono">NEXT_PUBLIC_</code> are inlined into the
        client bundle at build time and are permanently public. Never use that prefix for
        credentials.
      </Note>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={`Edit ${editing?.key}`}
        description="The new value applies to the next deployment."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                store.updateEnvVar(project.id, editing!.id, { value: editValue });
                toast({ message: `Updated ${editing!.key}`, type: "success" });
                setEditing(null);
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Textarea
          label="Value"
          rows={4}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          className="font-mono"
          autoFocus
        />
      </Modal>
    </>
  );
}
