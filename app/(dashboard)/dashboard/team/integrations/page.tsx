"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { Badge, Button, Card, EmptyState, Input, Tabs, useToast } from "@/components/ui";
import { Puzzle, Search } from "@/components/icons";

export default function IntegrationsPage() {
  const store = useStore();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("browse");
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(store.integrations.map((i) => i.category)))],
    [store.integrations]
  );

  const visible = store.integrations.filter((i) => {
    if (tab === "installed" && !i.installed) return false;
    if (category !== "All" && i.category !== category) return false;
    const q = query.trim().toLowerCase();
    if (q && !`${i.name} ${i.description} ${i.category}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const installedCount = store.integrations.filter((i) => i.installed).length;

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-heading-1 text-gray-1000">Integrations</h1>
        <p className="mt-1 text-sm text-gray-900">
          Connect third-party services to {store.currentTeam.name}. Installed integrations inject
          their environment variables into the projects you connect them to.
        </p>
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        className="mb-5"
        tabs={[
          { id: "browse", label: "Browse", count: store.integrations.length },
          { id: "installed", label: "Installed", count: installedCount },
        ]}
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="min-w-[220px] max-w-md flex-1">
          <Input
            placeholder="Search integrations…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            prefix={<Search size={15} />}
          />
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition-colors ${
                category === c
                  ? "bg-gray-1000 text-background-100"
                  : "text-gray-900 hover:bg-gray-200 hover:text-gray-1000"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Puzzle size={30} />}
          title="No integrations found"
          description="Try a different search term or category."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((integration) => (
            <Card key={integration.id} className="flex flex-col transition-colors hover:border-gray-500">
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-base font-semibold text-white"
                    style={{ background: integration.color }}
                  >
                    {integration.glyph}
                  </span>
                  {integration.installed && <Badge variant="green-subtle">Installed</Badge>}
                </div>

                <p className="text-sm font-medium text-gray-1000">{integration.name}</p>
                <Badge variant="gray-subtle" className="mt-1.5 self-start">
                  {integration.category}
                </Badge>
                <p className="mt-3 flex-1 text-[13px] leading-relaxed text-gray-900">
                  {integration.description}
                </p>
              </div>

              <div className="border-t border-gray-400 bg-background-200 p-3">
                <Button
                  variant={integration.installed ? "secondary" : "primary"}
                  size="small"
                  fullWidth
                  onClick={() => {
                    store.toggleIntegration(integration.id);
                    toast({
                      message: integration.installed
                        ? `Removed ${integration.name}`
                        : `Installed ${integration.name}`,
                      type: integration.installed ? "default" : "success",
                    });
                  }}
                >
                  {integration.installed ? "Remove" : "Add Integration"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
