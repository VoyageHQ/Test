"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { generateRuntimeLogs } from "@/lib/data/seed";
import { REGION_FLAGS } from "@/lib/data/frameworks";
import type { RuntimeLog } from "@/lib/data/types";
import { ProjectNotFound, useProjectParam } from "@/components/dashboard/project-header";
import { Badge, Button, Card, CopyButton, Input, Select, Switch } from "@/components/ui";
import { ChevronRight, Cross, Download, Search } from "@/components/icons";
import { cn, formatDateTime, randomId } from "@/lib/utils";

const PATHS = ["/", "/api/checkout", "/api/deployments", "/products/hoodie", "/dashboard", "/api/auth/session"];
const MESSAGES = ["Request completed", "Cache miss, revalidating", "Function invocation succeeded", "Streaming response started"];

export default function LogsPage() {
  const project = useProjectParam();

  const [live, setLive] = useState(true);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");
  const [env, setEnv] = useState("all");
  const [type, setType] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [streamed, setStreamed] = useState<RuntimeLog[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const base = useMemo(
    () => (project ? generateRuntimeLogs(project.id, 120, Date.now()) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [project?.id]
  );

  // Live tail: append a new request every couple of seconds.
  useEffect(() => {
    if (!live || !project) return;
    const timer = setInterval(() => {
      const isError = Math.random() > 0.9;
      const isWarn = !isError && Math.random() > 0.85;
      const next: RuntimeLog = {
        id: `live_${randomId(10)}`,
        ts: Date.now(),
        level: isError ? "error" : isWarn ? "warn" : "info",
        method: (["GET", "GET", "POST", "PUT"] as const)[Math.floor(Math.random() * 4)],
        path: PATHS[Math.floor(Math.random() * PATHS.length)],
        status: isError ? 500 : isWarn ? 404 : 200,
        durationMs: Math.floor(6 + Math.random() * 640),
        region: (["iad1", "sfo1", "fra1", "hnd1"] as const)[Math.floor(Math.random() * 4)],
        message: isError
          ? "Error: The Serverless Function exceeded the 10s timeout"
          : MESSAGES[Math.floor(Math.random() * MESSAGES.length)],
        requestId: randomId(16).toLowerCase(),
        host: "acme.com",
        type: "Function",
        cache: (["HIT", "MISS", "STALE"] as const)[Math.floor(Math.random() * 3)],
      };
      setStreamed((prev) => [next, ...prev].slice(0, 60));
    }, 2200);
    return () => clearInterval(timer);
  }, [live, project]);


  const logs = useMemo(() => [...streamed, ...base], [streamed, base]);

  const filtered = useMemo(
    () =>
      logs.filter((l) => {
        const q = query.trim().toLowerCase();
        if (q && !`${l.path} ${l.message} ${l.requestId} ${l.method}`.toLowerCase().includes(q))
          return false;
        if (level !== "all" && l.level !== level) return false;
        if (type !== "all" && l.type !== type) return false;
        if (statusFilter === "2xx" && (l.status < 200 || l.status >= 300)) return false;
        if (statusFilter === "3xx" && (l.status < 300 || l.status >= 400)) return false;
        if (statusFilter === "4xx" && (l.status < 400 || l.status >= 500)) return false;
        if (statusFilter === "5xx" && l.status < 500) return false;
        return true;
      }),
    [logs, query, level, type, statusFilter]
  );

  if (!project) return <ProjectNotFound />;

  const errorCount = filtered.filter((l) => l.level === "error").length;

  const exportLogs = () => {
    const text = filtered
      .map(
        (l) =>
          `${new Date(l.ts).toISOString()}  ${l.method} ${l.path} ${l.status} ${l.durationMs}ms ${l.region}  ${l.message}`
      )
      .join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.name}-runtime-logs.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-1 text-gray-1000">Runtime Logs</h1>
          <p className="mt-1 text-sm text-gray-900">
            {filtered.length} request{filtered.length === 1 ? "" : "s"}
            {errorCount > 0 && (
              <span className="text-red-900"> · {errorCount} with errors</span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-900">
            <Switch checked={live} onCheckedChange={setLive} label="Live tail" />
            <span className="flex items-center gap-1.5">
              {live && (
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-700 opacity-70" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-green-700" />
                </span>
              )}
              Live
            </span>
          </label>
          <Button variant="secondary" prefix={<Download size={14} />} onClick={exportLogs}>
            Export
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="min-w-[220px] flex-1">
          <Input
            placeholder="Search path, message, or request ID…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            prefix={<Search size={15} />}
            suffix={
              query ? (
                <button onClick={() => setQuery("")} aria-label="Clear">
                  <Cross size={13} />
                </button>
              ) : undefined
            }
          />
        </div>
        <Select value={env} onChange={(e) => setEnv(e.target.value)} className="w-auto min-w-[150px]">
          <option value="all">All Environments</option>
          <option value="production">Production</option>
          <option value="preview">Preview</option>
        </Select>
        <Select value={level} onChange={(e) => setLevel(e.target.value)} className="w-auto min-w-[130px]">
          <option value="all">All Levels</option>
          <option value="info">Info</option>
          <option value="warn">Warning</option>
          <option value="error">Error</option>
        </Select>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-auto min-w-[120px]">
          <option value="all">All Status</option>
          <option value="2xx">2xx</option>
          <option value="3xx">3xx</option>
          <option value="4xx">4xx</option>
          <option value="5xx">5xx</option>
        </Select>
        <Select value={type} onChange={(e) => setType(e.target.value)} className="w-auto min-w-[130px]">
          <option value="all">All Types</option>
          <option value="Function">Function</option>
          <option value="Edge">Edge</option>
          <option value="Static">Static</option>
          <option value="Middleware">Middleware</option>
        </Select>
      </div>

      <Card>
        <div className="hidden items-center gap-4 border-b border-gray-400 bg-background-200 px-4 py-2 font-mono text-[11px] text-gray-700 lg:flex">
          <span className="w-[70px]">Time</span>
          <span className="w-14">Status</span>
          <span className="w-14">Method</span>
          <span className="flex-1">Path</span>
          <span className="w-20 text-right">Duration</span>
          <span className="w-16">Region</span>
          <span className="w-6" />
        </div>

        <div ref={containerRef} className="max-h-[600px] overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="py-16 text-center text-sm text-gray-700">
              No logs match the current filters.
            </p>
          ) : (
            filtered.map((log) => (
              <div key={log.id} className="border-b border-gray-300 last:border-0">
                <button
                  onClick={() => setExpanded(expanded === log.id ? null : log.id)}
                  className={cn(
                    "flex w-full items-center gap-4 px-4 py-2 text-left font-mono text-[12.5px] transition-colors hover:bg-background-200",
                    log.level === "error" && "bg-red-100/40"
                  )}
                >
                  <span className="hidden w-[70px] shrink-0 text-gray-700 lg:block">
                    {new Date(log.ts).toLocaleTimeString("en-US", { hour12: false })}
                  </span>
                  <span
                    className={cn(
                      "w-14 shrink-0 tabular-nums",
                      log.status >= 500
                        ? "text-red-900"
                        : log.status >= 400
                          ? "text-amber-900"
                          : "text-green-900"
                    )}
                  >
                    {log.status}
                  </span>
                  <span className="hidden w-14 shrink-0 text-gray-900 lg:block">{log.method}</span>
                  <span className="min-w-0 flex-1 truncate text-gray-1000">{log.path}</span>
                  <span className="hidden w-20 shrink-0 text-right tabular-nums text-gray-900 lg:block">
                    {log.durationMs}ms
                  </span>
                  <span className="hidden w-16 shrink-0 text-gray-700 lg:block">
                    {REGION_FLAGS[log.region]} {log.region}
                  </span>
                  <ChevronRight
                    size={13}
                    className={cn(
                      "shrink-0 text-gray-600 transition-transform",
                      expanded === log.id && "rotate-90"
                    )}
                  />
                </button>

                {expanded === log.id && (
                  <div className="animate-fade-in border-t border-gray-300 bg-background-200 px-4 py-4">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <Detail label="Request ID">
                        <div className="flex items-center gap-1">
                          <span className="truncate font-mono text-[12.5px] text-gray-1000">
                            {log.requestId}
                          </span>
                          <CopyButton value={log.requestId} label="request ID" />
                        </div>
                      </Detail>
                      <Detail label="Timestamp">
                        <span className="text-[12.5px] text-gray-1000">
                          {formatDateTime(log.ts)}
                        </span>
                      </Detail>
                      <Detail label="Type">
                        <Badge variant="gray-subtle">{log.type}</Badge>
                      </Detail>
                      <Detail label="Cache">
                        <Badge
                          variant={
                            log.cache === "HIT"
                              ? "green-subtle"
                              : log.cache === "MISS"
                                ? "amber-subtle"
                                : "gray-subtle"
                          }
                        >
                          {log.cache}
                        </Badge>
                      </Detail>
                      <Detail label="Host">
                        <span className="text-[12.5px] text-gray-1000">{log.host}</span>
                      </Detail>
                      <Detail label="Region">
                        <span className="text-[12.5px] text-gray-1000">
                          {REGION_FLAGS[log.region]} {log.region}
                        </span>
                      </Detail>
                      <Detail label="Duration">
                        <span className="text-[12.5px] text-gray-1000">{log.durationMs}ms</span>
                      </Detail>
                      <Detail label="Level">
                        <Badge
                          variant={
                            log.level === "error"
                              ? "red-subtle"
                              : log.level === "warn"
                                ? "amber-subtle"
                                : "gray-subtle"
                          }
                        >
                          {log.level}
                        </Badge>
                      </Detail>
                    </div>

                    <div className="mt-4">
                      <p className="mb-1.5 text-xs text-gray-700">Message</p>
                      <pre
                        className={cn(
                          "overflow-x-auto rounded-md border border-gray-400 bg-background-100 px-3 py-2.5 font-mono text-[12.5px]",
                          log.level === "error" ? "text-red-900" : "text-gray-1000"
                        )}
                      >
                        {log.message}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-xs text-gray-700">{label}</p>
      {children}
    </div>
  );
}
