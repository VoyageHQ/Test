"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { useStore } from "@/lib/store";
import { useTheme } from "@/components/theme";
import { Kbd } from "@/components/ui";
import {
  BarChart, Book, Box, ChevronRight, Cloud, CreditCard, Globe, Layers, Moon,
  Plus, Puzzle, Search, Settings, Sun, Terminal, Users, Zap,
} from "@/components/icons";
import { cn } from "@/lib/utils";

interface Command {
  id: string;
  label: string;
  group: string;
  icon: React.ReactNode;
  hint?: string;
  run: () => void;
  keywords?: string;
}

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const router = useRouter();
  const store = useStore();
  const { setTheme } = useTheme();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 10);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const commands = useMemo<Command[]>(() => {
    const nav = (href: string) => () => {
      router.push(href);
      setOpen(false);
    };

    const projectCommands: Command[] = store.teamProjects.map((p) => ({
      id: `project-${p.id}`,
      label: p.name,
      group: "Projects",
      icon: <Box size={15} />,
      hint: p.gitRepo,
      keywords: `${p.gitRepo} ${p.framework}`,
      run: nav(`/dashboard/${p.name}`),
    }));

    const teamCommands: Command[] = store.teams.map((t) => ({
      id: `team-${t.id}`,
      label: `Switch to ${t.name}`,
      group: "Teams",
      icon: <Users size={15} />,
      hint: t.plan,
      run: () => {
        store.switchTeam(t.id);
        router.push("/dashboard");
        setOpen(false);
      },
    }));

    return [
      {
        id: "new-project",
        label: "Create new Project",
        group: "Actions",
        icon: <Plus size={15} />,
        hint: "⇧N",
        run: nav("/new"),
      },
      { id: "go-projects", label: "Go to Projects", group: "Navigation", icon: <Box size={15} />, run: nav("/dashboard") },
      { id: "go-domains", label: "Go to Domains", group: "Navigation", icon: <Globe size={15} />, run: nav("/dashboard/team/domains") },
      { id: "go-storage", label: "Go to Storage", group: "Navigation", icon: <Cloud size={15} />, run: nav("/dashboard/team/storage") },
      { id: "go-observability", label: "Go to Observability", group: "Navigation", icon: <BarChart size={15} />, run: nav("/dashboard/team/observability") },
      { id: "go-ai", label: "Go to AI Gateway", group: "Navigation", icon: <Zap size={15} />, run: nav("/dashboard/team/ai") },
      { id: "go-integrations", label: "Go to Integrations", group: "Navigation", icon: <Puzzle size={15} />, run: nav("/dashboard/team/integrations") },
      { id: "go-activity", label: "Go to Activity", group: "Navigation", icon: <Layers size={15} />, run: nav("/dashboard/team/activity") },
      { id: "go-usage", label: "Go to Usage", group: "Navigation", icon: <CreditCard size={15} />, run: nav("/dashboard/team/usage") },
      { id: "go-settings", label: "Team Settings", group: "Navigation", icon: <Settings size={15} />, run: nav("/dashboard/team/settings") },
      ...projectCommands,
      ...teamCommands,
      {
        id: "theme-light",
        label: "Change theme to Light",
        group: "Preferences",
        icon: <Sun size={15} />,
        run: () => {
          setTheme("light");
          setOpen(false);
        },
      },
      {
        id: "theme-dark",
        label: "Change theme to Dark",
        group: "Preferences",
        icon: <Moon size={15} />,
        run: () => {
          setTheme("dark");
          setOpen(false);
        },
      },
      { id: "docs", label: "Search Documentation", group: "Resources", icon: <Book size={15} />, run: nav("/docs") },
      { id: "changelog", label: "View Changelog", group: "Resources", icon: <Terminal size={15} />, run: nav("/changelog") },
    ];
  }, [store, router, setTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) =>
      `${c.label} ${c.group} ${c.keywords ?? ""} ${c.hint ?? ""}`.toLowerCase().includes(q)
    );
  }, [commands, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, Command[]>();
    for (const c of filtered) {
      if (!map.has(c.group)) map.set(c.group, []);
      map.get(c.group)!.push(c);
    }
    return [...map.entries()];
  }, [filtered]);

  const flat = grouped.flatMap(([, items]) => items);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${cursor}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[150] flex items-start justify-center px-4 pt-[12vh]">
      <div className="absolute inset-0 animate-fade-in bg-black/50 backdrop-blur-[2px]" onClick={() => setOpen(false)} />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-xl animate-scale-in overflow-hidden rounded-xl border border-gray-400 bg-background-100 shadow-menu"
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setCursor((c) => Math.min(c + 1, flat.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setCursor((c) => Math.max(c - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            flat[cursor]?.run();
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-gray-400 px-4">
          <Search size={16} className="shrink-0 text-gray-700" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What do you need?"
            className="h-14 w-full bg-transparent text-[15px] text-gray-1000 outline-none placeholder:text-gray-700"
          />
          <Kbd>Esc</Kbd>
        </div>

        <div ref={listRef} className="max-h-[380px] overflow-y-auto p-2">
          {flat.length === 0 ? (
            <p className="px-3 py-10 text-center text-sm text-gray-700">
              No results for &ldquo;{query}&rdquo;
            </p>
          ) : (
            grouped.map(([group, items]) => (
              <div key={group} className="mb-2 last:mb-0">
                <p className="px-3 py-1.5 text-xs font-medium text-gray-700">{group}</p>
                {items.map((cmd) => {
                  const index = flat.indexOf(cmd);
                  return (
                    <button
                      key={cmd.id}
                      data-index={index}
                      onMouseEnter={() => setCursor(index)}
                      onClick={cmd.run}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors",
                        index === cursor ? "bg-gray-200 text-gray-1000" : "text-gray-1000"
                      )}
                    >
                      <span className="shrink-0 text-gray-900">{cmd.icon}</span>
                      <span className="flex-1 truncate">{cmd.label}</span>
                      {cmd.hint && (
                        <span className="shrink-0 truncate text-xs text-gray-700">{cmd.hint}</span>
                      )}
                      <ChevronRight size={13} className="shrink-0 text-gray-600" />
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center gap-4 border-t border-gray-400 bg-background-200 px-4 py-2.5 text-xs text-gray-700">
          <span className="flex items-center gap-1.5">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> navigate
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>↵</Kbd> select
          </span>
          <span className="ml-auto flex items-center gap-1.5">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd> toggle
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
