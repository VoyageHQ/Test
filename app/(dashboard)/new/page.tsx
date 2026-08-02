"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { FRAMEWORK_LIST, FRAMEWORKS } from "@/lib/data/frameworks";
import { TEMPLATES } from "@/lib/data/templates";
import type { Framework, GitProvider } from "@/lib/data/types";
import {
  Badge, Button, Input, Note, Select, useToast,
} from "@/components/ui";
import {
  BitbucketIcon, ChevronDown, ChevronRight, GitHubIcon, GitLabIcon, Loader, Plus,
  Search, Trash, VercelLogo,
} from "@/components/icons";
import { cn, slugify, timeAgo } from "@/lib/utils";

interface Repo {
  name: string;
  fullName: string;
  provider: GitProvider;
  framework: Framework;
  private: boolean;
  updatedAt: number;
}

const DAY = 86_400_000;

const REPOS: Repo[] = [
  { name: "storefront-v2", fullName: "acme-inc/storefront-v2", provider: "github", framework: "nextjs", private: true, updatedAt: Date.now() - 2 * 3600_000 },
  { name: "agent-playground", fullName: "acme-inc/agent-playground", provider: "github", framework: "eve", private: true, updatedAt: Date.now() - 8 * 3600_000 },
  { name: "docs-site", fullName: "acme-inc/docs-site", provider: "github", framework: "astro", private: false, updatedAt: Date.now() - DAY },
  { name: "checkout-api", fullName: "acme-inc/checkout-api", provider: "github", framework: "hono", private: true, updatedAt: Date.now() - 2 * DAY },
  { name: "portfolio", fullName: "danielspicer/portfolio", provider: "github", framework: "nextjs", private: false, updatedAt: Date.now() - 4 * DAY },
  { name: "recipes", fullName: "danielspicer/recipes", provider: "github", framework: "svelte", private: false, updatedAt: Date.now() - 6 * DAY },
  { name: "ml-serving", fullName: "acme-inc/ml-serving", provider: "github", framework: "python", private: true, updatedAt: Date.now() - 9 * DAY },
  { name: "design-tokens", fullName: "acme-inc/design-tokens", provider: "gitlab", framework: "react", private: true, updatedAt: Date.now() - 12 * DAY },
  { name: "landing-experiments", fullName: "acme-inc/landing-experiments", provider: "github", framework: "remix", private: true, updatedAt: Date.now() - 15 * DAY },
  { name: "status-page", fullName: "acme-inc/status-page", provider: "bitbucket", framework: "nuxt", private: false, updatedAt: Date.now() - 21 * DAY },
  { name: "internal-tools", fullName: "acme-inc/internal-tools", provider: "github", framework: "nextjs", private: true, updatedAt: Date.now() - 28 * DAY },
  { name: "blog-astro", fullName: "danielspicer/blog-astro", provider: "github", framework: "astro", private: false, updatedAt: Date.now() - 40 * DAY },
];

const PROVIDERS: { id: GitProvider; label: string; icon: React.ReactNode }[] = [
  { id: "github", label: "GitHub", icon: <GitHubIcon size={15} /> },
  { id: "gitlab", label: "GitLab", icon: <GitLabIcon size={15} /> },
  { id: "bitbucket", label: "Bitbucket", icon: <BitbucketIcon size={15} /> },
];

/** Project names that would shadow a dashboard route. */
const RESERVED = ["team", "new", "dashboard"];

export default function NewProjectPage() {
  return (
    <Suspense fallback={<div className="p-10" />}>
      <NewProjectInner />
    </Suspense>
  );
}

function NewProjectInner() {
  const router = useRouter();
  const store = useStore();
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const templateSlug = searchParams.get("template");
  const template = templateSlug ? TEMPLATES.find((t) => t.slug === templateSlug) : undefined;

  const [step, setStep] = useState<"select" | "configure">(template ? "configure" : "select");
  const [repo, setRepo] = useState<Repo | null>(
    template
      ? {
          name: template.slug,
          fullName: `vercel/${template.slug}`,
          provider: "github",
          framework: (template.framework.toLowerCase().replace(/[^a-z]/g, "") as Framework) in FRAMEWORKS
            ? ((template.framework.toLowerCase().replace(/[^a-z]/g, "")) as Framework)
            : "nextjs",
          private: false,
          updatedAt: Date.now(),
        }
      : null
  );

  const [provider, setProvider] = useState<GitProvider>("github");
  const [query, setQuery] = useState("");
  const [deploying, setDeploying] = useState(false);

  const [name, setName] = useState(template ? slugify(template.name) : "");
  const [framework, setFramework] = useState<Framework>(repo?.framework ?? "nextjs");
  const [rootDirectory, setRootDirectory] = useState("./");
  const [showBuildSettings, setShowBuildSettings] = useState(false);
  const [buildCommand, setBuildCommand] = useState("");
  const [outputDirectory, setOutputDirectory] = useState("");
  const [installCommand, setInstallCommand] = useState("");
  const [envVars, setEnvVars] = useState<{ key: string; value: string }[]>([{ key: "", value: "" }]);
  const [error, setError] = useState("");

  const filteredRepos = useMemo(
    () =>
      REPOS.filter(
        (r) =>
          r.provider === provider &&
          (!query || r.fullName.toLowerCase().includes(query.toLowerCase()))
      ),
    [provider, query]
  );

  const meta = FRAMEWORKS[framework];

  const selectRepo = (r: Repo) => {
    setRepo(r);
    setName(slugify(r.name));
    setFramework(r.framework);
    setStep("configure");
  };

  const deploy = () => {
    const finalName = slugify(name);
    if (!finalName) {
      setError("Project name is required.");
      return;
    }
    if (RESERVED.includes(finalName)) {
      setError(`"${finalName}" is reserved. Choose a different name.`);
      return;
    }
    if (store.projects.some((p) => p.name === finalName && p.teamId === store.currentTeamId)) {
      setError("A project with this name already exists on this team.");
      return;
    }

    setError("");
    setDeploying(true);

    const { project, deployment } = store.createProject({
      name: finalName,
      framework,
      gitRepo: repo!.fullName,
      gitProvider: repo!.provider,
      rootDirectory,
      buildCommand: buildCommand || null,
      outputDirectory: outputDirectory || null,
      installCommand: installCommand || null,
      envVars: envVars.filter((e) => e.key.trim()),
    });

    toast({ message: `Deploying ${project.name}`, type: "success" });
    router.push(`/dashboard/${project.name}/deployments/${deployment.id}`);
  };

  /* ------------------------------------------------------------- Step 1 */

  if (step === "select") {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-display-3 text-gray-1000">Let&rsquo;s build something new.</h1>
        <p className="mt-3 text-base text-gray-900">
          To deploy a new project, import an existing Git repository or get started with one of our
          templates.
        </p>

        <div className="mt-10 rounded-xl border border-gray-400 bg-background-100">
          <div className="border-b border-gray-400 p-5">
            <h2 className="text-heading-2 text-gray-1000">Import Git Repository</h2>
          </div>

          <div className="flex flex-col gap-3 p-5 sm:flex-row">
            <Select
              value={provider}
              onChange={(e) => setProvider(e.target.value as GitProvider)}
              className="sm:w-48"
            >
              {PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </Select>
            <Input
              placeholder="Search…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              prefix={<Search size={15} />}
            />
          </div>

          <div className="max-h-[420px] overflow-y-auto border-t border-gray-400">
            {filteredRepos.length === 0 ? (
              <p className="px-5 py-12 text-center text-sm text-gray-700">
                No repositories found on {PROVIDERS.find((p) => p.id === provider)!.label}.
              </p>
            ) : (
              filteredRepos.map((r, i) => (
                <div
                  key={r.fullName}
                  className={cn(
                    "flex items-center gap-3 px-5 py-3",
                    i > 0 && "border-t border-gray-300"
                  )}
                >
                  <span className="shrink-0 text-gray-1000">
                    {r.provider === "github" ? (
                      <GitHubIcon size={16} />
                    ) : r.provider === "gitlab" ? (
                      <GitLabIcon size={16} />
                    ) : (
                      <BitbucketIcon size={16} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate text-sm text-gray-1000">
                      {r.fullName}
                      {r.private && <Badge variant="gray-subtle">Private</Badge>}
                    </p>
                    <p className="text-xs text-gray-700">{timeAgo(r.updatedAt)}</p>
                  </div>
                  <Button size="small" onClick={() => selectRepo(r)}>
                    Import
                  </Button>
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-gray-400 bg-background-200 px-5 py-3.5 text-sm">
            <span className="text-gray-900">Missing a repository?</span>
            <button className="text-gray-1000 underline underline-offset-4">
              Adjust GitHub App Permissions
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-gray-400 bg-background-100 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-heading-2 text-gray-1000">Clone Template</h2>
              <p className="mt-1 text-sm text-gray-900">
                Start from a working example instead of an empty repository.
              </p>
            </div>
            <Link
              href="/templates"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-gray-1000 hover:underline"
            >
              Browse All <ChevronRight size={13} />
            </Link>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {TEMPLATES.filter((t) => t.featured)
              .slice(0, 3)
              .map((t) => (
                <Link
                  key={t.slug}
                  href={`/new?template=${t.slug}`}
                  className="rounded-lg border border-gray-400 p-4 transition-colors hover:border-gray-500"
                >
                  <p className="text-sm font-medium text-gray-1000">{t.name}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-gray-900">{t.description}</p>
                </Link>
              ))}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------- Step 2 */

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <button
        onClick={() => setStep("select")}
        className="mb-6 text-sm text-gray-900 hover:text-gray-1000"
      >
        ← Back to repository selection
      </button>

      <h1 className="text-display-3 text-gray-1000">You&rsquo;re almost done.</h1>
      <p className="mt-3 text-base text-gray-900">
        Please follow the steps to configure your Project and deploy it.
      </p>

      <div className="mt-10 overflow-hidden rounded-xl border border-gray-400 bg-background-100">
        {/* Source */}
        <div className="flex items-center gap-3 border-b border-gray-400 bg-background-200 px-5 py-4">
          <span className="text-gray-1000">
            {repo!.provider === "github" ? (
              <GitHubIcon size={16} />
            ) : repo!.provider === "gitlab" ? (
              <GitLabIcon size={16} />
            ) : (
              <BitbucketIcon size={16} />
            )}
          </span>
          <span className="truncate text-sm text-gray-1000">{repo!.fullName}</span>
          <Badge variant="gray-subtle" className="ml-auto">
            main
          </Badge>
        </div>

        <div className="flex flex-col gap-6 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Project Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={error}
              hint={!error ? `Will deploy to ${slugify(name) || "project"}.vercel.app` : undefined}
            />
            <Select
              label="Framework Preset"
              value={framework}
              onChange={(e) => setFramework(e.target.value as Framework)}
            >
              {FRAMEWORK_LIST.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </Select>
          </div>

          <Input
            label="Root Directory"
            value={rootDirectory}
            onChange={(e) => setRootDirectory(e.target.value)}
            hint="The directory within your project where your code is located. Leave as ./ for a standard repo."
          />

          {/* Build settings */}
          <div className="rounded-lg border border-gray-400">
            <button
              onClick={() => setShowBuildSettings((s) => !s)}
              className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-gray-1000"
            >
              Build and Output Settings
              <ChevronDown
                size={15}
                className={cn("text-gray-700 transition-transform", showBuildSettings && "rotate-180")}
              />
            </button>
            {showBuildSettings && (
              <div className="flex flex-col gap-4 border-t border-gray-400 p-4">
                <Input
                  label="Build Command"
                  placeholder={meta.buildCommand}
                  value={buildCommand}
                  onChange={(e) => setBuildCommand(e.target.value)}
                />
                <Input
                  label="Output Directory"
                  placeholder={meta.outputDirectory}
                  value={outputDirectory}
                  onChange={(e) => setOutputDirectory(e.target.value)}
                />
                <Input
                  label="Install Command"
                  placeholder={meta.installCommand}
                  value={installCommand}
                  onChange={(e) => setInstallCommand(e.target.value)}
                />
                <Note>
                  Leave a field blank to use the framework default shown as its placeholder.
                </Note>
              </div>
            )}
          </div>

          {/* Environment variables */}
          <div className="rounded-lg border border-gray-400 p-4">
            <p className="mb-1 text-sm font-medium text-gray-1000">Environment Variables</p>
            <p className="mb-4 text-xs text-gray-900">
              Variables added here are applied to Production, Preview, and Development.
            </p>

            <div className="flex flex-col gap-2.5">
              {envVars.map((env, i) => (
                <div key={i} className="flex items-start gap-2">
                  <Input
                    placeholder="KEY"
                    value={env.key}
                    onChange={(e) =>
                      setEnvVars((vars) =>
                        vars.map((v, vi) => (vi === i ? { ...v, key: e.target.value } : v))
                      )
                    }
                    inputSize="small"
                  />
                  <Input
                    placeholder="value"
                    value={env.value}
                    onChange={(e) =>
                      setEnvVars((vars) =>
                        vars.map((v, vi) => (vi === i ? { ...v, value: e.target.value } : v))
                      )
                    }
                    inputSize="small"
                  />
                  <button
                    onClick={() => setEnvVars((vars) => vars.filter((_, vi) => vi !== i))}
                    disabled={envVars.length === 1}
                    className="mt-1 shrink-0 rounded p-1.5 text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-1000 disabled:opacity-40"
                    aria-label="Remove variable"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => setEnvVars((vars) => [...vars, { key: "", value: "" }])}
              className="mt-3 inline-flex items-center gap-1.5 text-sm text-gray-1000 hover:underline"
            >
              <Plus size={13} /> Add Another
            </button>
          </div>
        </div>

        <div className="border-t border-gray-400 bg-background-200 px-5 py-4">
          <Button size="large" fullWidth onClick={deploy} loading={deploying} prefix={!deploying ? <VercelLogo size={13} /> : undefined}>
            {deploying ? "Creating deployment…" : "Deploy"}
          </Button>
        </div>
      </div>

      {deploying && (
        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-900">
          <Loader size={14} /> Provisioning build resources…
        </div>
      )}
    </div>
  );
}
