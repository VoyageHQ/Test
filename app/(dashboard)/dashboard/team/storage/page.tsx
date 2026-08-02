"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { REGION_FLAGS, REGION_NAMES } from "@/lib/data/frameworks";
import type { StorageStore } from "@/lib/data/types";
import {
  Badge, Button, Card, EmptyState, Input, Menu, MenuDivider, MenuItem, Modal, Note, Select, useToast,
} from "@/components/ui";
import { Cloud, Database, MoreHorizontal, Plus, Trash, Zap } from "@/components/icons";
import { formatBytes, formatDate, formatNumber, randomId, slugify } from "@/lib/utils";

const STORE_TYPES = [
  {
    id: "Blob",
    name: "Blob",
    description: "Files, images, and video with a global CDN in front. Client uploads with signed URLs.",
    icon: <Cloud size={18} />,
    accent: "#0070F3",
  },
  {
    id: "Edge Config",
    name: "Edge Config",
    description: "Ultra-low-latency key–value reads at the edge with no database round trip.",
    icon: <Zap size={18} />,
    accent: "#7928CA",
  },
  {
    id: "Postgres",
    name: "Postgres",
    description: "Serverless Postgres with branching, provisioned through Neon.",
    icon: <Database size={18} />,
    accent: "#00E599",
  },
  {
    id: "Redis",
    name: "Redis",
    description: "Serverless Redis for caching, rate limiting, and sessions, provisioned through Upstash.",
    icon: <Database size={18} />,
    accent: "#00C98D",
  },
] as const;

export default function StoragePage() {
  const store = useStore();
  const { toast } = useToast();

  const [stores, setStores] = useState<StorageStore[]>(store.storage);
  const [creating, setCreating] = useState(false);
  const [type, setType] = useState<StorageStore["type"]>("Blob");
  const [name, setName] = useState("");
  const [region, setRegion] = useState("iad1");
  const [error, setError] = useState("");

  const create = () => {
    const slug = slugify(name);
    if (!slug) {
      setError("Store name is required.");
      return;
    }
    if (stores.some((s) => s.name === slug)) {
      setError("A store with that name already exists.");
      return;
    }
    setError("");
    setStores((s) => [
      {
        id: `store_${randomId(10)}`,
        name: slug,
        type,
        region: region as StorageStore["region"],
        createdAt: Date.now(),
        sizeBytes: 0,
        reads: 0,
        writes: 0,
        projects: [],
      },
      ...s,
    ]);
    toast({ message: `Created ${slug}`, type: "success" });
    setName("");
    setCreating(false);
  };

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-1 text-gray-1000">Storage</h1>
          <p className="mt-1 text-sm text-gray-900">
            Databases and stores connected to {store.currentTeam.name}
          </p>
        </div>
        <Button prefix={<Plus size={14} />} onClick={() => setCreating(true)}>
          Create Store
        </Button>
      </div>

      {stores.length === 0 ? (
        <EmptyState
          icon={<Database size={30} />}
          title="No stores yet"
          description="Provision a database or store and Vercel injects its connection variables into your projects."
          action={
            <Button onClick={() => setCreating(true)} prefix={<Plus size={14} />}>
              Create Store
            </Button>
          }
        />
      ) : (
        <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stores.map((s) => {
            const meta = STORE_TYPES.find((t) => t.id === s.type);
            return (
              <Card key={s.id} className="transition-colors hover:border-gray-500">
                <div className="flex items-start gap-3 p-5">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                    style={{ background: meta?.accent ?? "#666" }}
                  >
                    {meta?.icon}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-medium text-gray-1000">{s.name}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-700">
                      {s.type} · {REGION_FLAGS[s.region]} {s.region}
                    </p>
                  </div>

                  <Menu
                    align="end"
                    trigger={
                      <button
                        className="rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000"
                        aria-label="Store actions"
                      >
                        <MoreHorizontal size={15} />
                      </button>
                    }
                  >
                    <>
                      <MenuItem href="/docs/storage">Open Documentation</MenuItem>
                      <MenuItem>Connect to Project</MenuItem>
                      <MenuDivider />
                      <MenuItem
                        danger
                        icon={<Trash size={15} />}
                        onClick={() => {
                          setStores((cur) => cur.filter((x) => x.id !== s.id));
                          toast({ message: `Deleted ${s.name}` });
                        }}
                      >
                        Delete Store
                      </MenuItem>
                    </>
                  </Menu>
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-gray-400 px-5 py-3.5 text-center">
                  <Stat label="Size" value={formatBytes(s.sizeBytes)} />
                  <Stat label="Reads" value={formatNumber(s.reads)} />
                  <Stat label="Writes" value={formatNumber(s.writes)} />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-t border-gray-400 bg-background-200 px-5 py-3">
                  {s.projects.length === 0 ? (
                    <span className="text-xs text-gray-700">Not connected to any project</span>
                  ) : (
                    s.projects.map((p) => (
                      <Badge key={p} variant="gray-subtle">
                        {p}
                      </Badge>
                    ))
                  )}
                  <span className="ml-auto text-xs text-gray-700">{formatDate(s.createdAt)}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Marketplace */}
      <h2 className="mb-4 text-heading-2 text-gray-1000">Create a new store</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STORE_TYPES.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setType(t.id);
              setCreating(true);
            }}
            className="rounded-xl border border-gray-400 bg-background-100 p-5 text-left transition-colors hover:border-gray-500"
          >
            <span
              className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg text-white"
              style={{ background: t.accent }}
            >
              {t.icon}
            </span>
            <p className="text-sm font-medium text-gray-1000">{t.name}</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-gray-900">{t.description}</p>
          </button>
        ))}
      </div>

      <Note type="info" className="mt-6">
        Provisioning a store generates its connection environment variables and injects them into
        every project you connect it to.
      </Note>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title={`Create ${type} Store`}
        description="The store's connection variables are added to the projects you connect it to."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button onClick={create}>Create</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Select
            label="Type"
            value={type}
            onChange={(e) => setType(e.target.value as StorageStore["type"])}
          >
            {STORE_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>

          <Input
            label="Store Name"
            placeholder="my-store"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={error}
            autoFocus
          />

          <Select label="Primary Region" value={region} onChange={(e) => setRegion(e.target.value)}>
            {["iad1", "sfo1", "fra1", "hnd1", "syd1", "gru1"].map((r) => (
              <option key={r} value={r}>
                {REGION_FLAGS[r]} {REGION_NAMES[r]}
              </option>
            ))}
          </Select>
        </div>
      </Modal>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm tabular-nums text-gray-1000">{value}</p>
      <p className="text-xs text-gray-700">{label}</p>
    </div>
  );
}
