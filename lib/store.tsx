"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { generateBuildLog, materializeLogs } from "./data/build-logs";
import { FRAMEWORKS } from "./data/frameworks";
import { createSeedState } from "./data/seed";
import type {
  AppState,
  Deployment,
  DeploymentTarget,
  DomainRecord,
  EnvVar,
  Framework,
  GitProvider,
  LogLine,
  Project,
  Region,
  Team,
  TeamMember,
} from "./data/types";
import { commitSha, hashString, randomId, slugify } from "./utils";

const STORAGE_KEY = "vercel-replica-state-v1";
/** Wall-clock build takes minutes; the replica compresses it to ~10 seconds. */
const BUILD_SPEED = 0.3;

interface StoreValue extends AppState {
  ready: boolean;
  currentTeam: Team;
  teamProjects: Project[];

  switchTeam: (teamId: string) => void;
  createTeam: (name: string) => Team;

  getProject: (nameOrId: string) => Project | undefined;
  createProject: (input: CreateProjectInput) => { project: Project; deployment: Deployment };
  updateProject: (id: string, patch: Partial<Project>) => void;
  updateProjectSettings: (id: string, patch: Partial<Project["settings"]>) => void;
  deleteProject: (id: string) => void;
  toggleFavorite: (id: string) => void;
  transferProject: (id: string, teamId: string) => void;

  projectDeployments: (projectId: string) => Deployment[];
  getDeployment: (id: string) => Deployment | undefined;
  deploymentLogs: (deployment: Deployment) => LogLine[];
  createDeployment: (projectId: string, opts?: CreateDeploymentOpts) => Deployment;
  cancelDeployment: (id: string) => void;
  deleteDeployment: (id: string) => void;
  promoteToProduction: (id: string) => void;
  rollbackTo: (id: string) => void;

  addDomain: (projectId: string, name: string, opts?: Partial<DomainRecord>) => DomainRecord;
  removeDomain: (projectId: string, domainId: string) => void;
  verifyDomain: (projectId: string, domainId: string) => void;
  setPrimaryDomain: (projectId: string, domainId: string) => void;

  addEnvVar: (projectId: string, envVar: Omit<EnvVar, "id" | "createdAt" | "updatedAt">) => void;
  updateEnvVar: (projectId: string, id: string, patch: Partial<EnvVar>) => void;
  deleteEnvVar: (projectId: string, id: string) => void;

  addAccountDomain: (name: string) => void;
  removeAccountDomain: (id: string) => void;

  toggleIntegration: (id: string) => void;

  inviteMember: (teamId: string, email: string, role: TeamMember["role"]) => void;
  removeMember: (teamId: string, memberId: string) => void;
  updateMemberRole: (teamId: string, memberId: string, role: TeamMember["role"]) => void;
  updateTeam: (teamId: string, patch: Partial<Team>) => void;

  resetAll: () => void;
}

export interface CreateProjectInput {
  name: string;
  framework: Framework;
  gitRepo: string;
  gitProvider: GitProvider;
  teamId?: string;
  rootDirectory?: string;
  buildCommand?: string | null;
  outputDirectory?: string | null;
  installCommand?: string | null;
  envVars?: { key: string; value: string }[];
}

export interface CreateDeploymentOpts {
  target?: DeploymentTarget;
  branch?: string;
  commitMessage?: string;
  source?: Deployment["source"];
  /** Force the simulated build to fail — used by the "redeploy" error path. */
  fail?: boolean;
}

const StoreContext = createContext<StoreValue | null>(null);

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}

/* -------------------------------------------------------- persistence utils */

/** Logs dominate the payload, so finished builds drop them and regenerate on read. */
function serialize(state: AppState): string {
  return JSON.stringify({
    ...state,
    deployments: state.deployments.map((d) =>
      d.state === "READY" || d.state === "ERROR" || d.state === "CANCELED"
        ? { ...d, logs: [] }
        : d
    ),
  });
}

function load(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed?.projects || !parsed?.teams) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);
  const [ready, setReady] = useState(false);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>[]>>(new Map());

  // Seed (or rehydrate) after mount so server and client markup always match.
  useEffect(() => {
    const stored = load();
    setState(stored ?? createSeedState(Date.now()));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!state) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, serialize(state));
      } catch {
        /* quota exceeded — the in-memory state stays authoritative */
      }
    }, 400);
    return () => clearTimeout(t);
  }, [state]);

  // Clear pending build timers on unmount.
  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((list) => list.forEach(clearTimeout));
      map.clear();
    };
  }, []);

  const patchDeployment = useCallback((id: string, patch: Partial<Deployment>) => {
    setState((s) =>
      s
        ? { ...s, deployments: s.deployments.map((d) => (d.id === id ? { ...d, ...patch } : d)) }
        : s
    );
  }, []);

  /**
   * Streams a generated build log into a deployment, advancing its state
   * through the same phases the real dashboard shows.
   */
  const runBuild = useCallback(
    (deployment: Deployment, project: Project, fail: boolean) => {
      const raw = generateBuildLog({
        framework: project.framework,
        projectName: project.name,
        repo: project.gitRepo,
        branch: deployment.branch,
        commitSha: deployment.commitSha,
        region: deployment.region,
        seed: hashString(deployment.id),
        fail,
      });

      const handles: ReturnType<typeof setTimeout>[] = [];
      let elapsed = 0;
      const startedAt = Date.now();

      handles.push(
        setTimeout(() => patchDeployment(deployment.id, { state: "INITIALIZING" }), 700)
      );

      raw.forEach((line, i) => {
        elapsed += line.delay * BUILD_SPEED;
        handles.push(
          setTimeout(() => {
            setState((s) => {
              if (!s) return s;
              const target = s.deployments.find((d) => d.id === deployment.id);
              if (!target || target.state === "CANCELED") return s;

              const nextLine: LogLine = {
                id: `log_${i}`,
                ts: Date.now(),
                text: line.text,
                level: line.level,
              };

              let nextState = target.state;
              if (i === 2) nextState = "BUILDING";
              if (line.text.startsWith("Deploying outputs")) nextState = "UPLOADING";

              return {
                ...s,
                deployments: s.deployments.map((d) =>
                  d.id === deployment.id
                    ? { ...d, logs: [...d.logs, nextLine], state: nextState }
                    : d
                ),
              };
            });
          }, 700 + elapsed)
        );
      });

      // Final transition once the stream drains.
      handles.push(
        setTimeout(
          () => {
            setState((s) => {
              if (!s) return s;
              const target = s.deployments.find((d) => d.id === deployment.id);
              if (!target || target.state === "CANCELED") return s;

              const readyAt = Date.now();
              const finished: Partial<Deployment> = fail
                ? { state: "ERROR", errorMessage: 'Command "npm run build" exited with 1' }
                : { state: "READY", readyAt, current: target.target === "production" };

              return {
                ...s,
                deployments: s.deployments.map((d) => {
                  if (d.id === deployment.id) {
                    return { ...d, ...finished, buildDurationMs: readyAt - startedAt };
                  }
                  // A new production deployment takes over the production alias.
                  if (
                    !fail &&
                    target.target === "production" &&
                    d.projectId === target.projectId &&
                    d.current
                  ) {
                    return { ...d, current: false };
                  }
                  return d;
                }),
              };
            });
            timers.current.delete(deployment.id);
          },
          700 + elapsed + 400
        )
      );

      timers.current.set(deployment.id, handles);
    },
    [patchDeployment]
  );

  /* ------------------------------------------------------------- actions */

  const value = useMemo<StoreValue | null>(() => {
    if (!state) return null;

    const currentTeam =
      state.teams.find((t) => t.id === state.currentTeamId) ?? state.teams[0];
    const teamProjects = state.projects.filter((p) => p.teamId === currentTeam.id);

    const getProject = (nameOrId: string) =>
      state.projects.find(
        (p) => p.id === nameOrId || (p.name === nameOrId && p.teamId === currentTeam.id)
      ) ?? state.projects.find((p) => p.name === nameOrId);

    const buildDeployment = (
      project: Project,
      opts: CreateDeploymentOpts = {}
    ): Deployment => {
      const target = opts.target ?? "production";
      const branch = opts.branch ?? project.productionBranch;
      const shortId = randomId(9).toLowerCase();
      const sha = commitSha();
      const primary = project.domains.find((d) => d.isPrimary);
      const branchAlias = `${project.name}-git-${branch.replace(/\//g, "-")}.vercel.app`;

      // A new project's primary domain is its own *.vercel.app, so dedupe.
      const aliases =
        target === "production"
          ? Array.from(
              new Set([
                `${project.name}.vercel.app`,
                branchAlias,
                ...(primary ? [primary.name] : []),
              ])
            )
          : [branchAlias];

      return {
        id: `dpl_${randomId(24)}`,
        projectId: project.id,
        url: `${project.name}-${shortId}-${project.teamId.slice(0, 6)}.vercel.app`,
        aliases,
        state: "QUEUED",
        target,
        current: false,
        branch,
        commitSha: sha,
        commitMessage: opts.commitMessage ?? "Deployment triggered from the dashboard",
        authorName: state.user.name,
        authorUsername: state.user.username,
        createdAt: Date.now(),
        buildDurationMs: 0,
        source: opts.source ?? "redeploy",
        logs: [],
        outputSizeBytes: Math.floor(1.4e6 + Math.random() * 3.8e7),
        region: project.settings.functionRegion,
        warnings: [],
      };
    };

    const store: StoreValue = {
      ...state,
      ready,
      currentTeam,
      teamProjects,

      switchTeam: (teamId) => setState((s) => (s ? { ...s, currentTeamId: teamId } : s)),

      createTeam: (name) => {
        const team: Team = {
          id: `team_${randomId(12)}`,
          name,
          slug: slugify(name),
          plan: "pro",
          personal: false,
          createdAt: Date.now(),
          members: [
            {
              id: state.user.id,
              name: state.user.name,
              email: state.user.email,
              role: "Owner",
              joinedAt: Date.now(),
            },
          ],
        };
        setState((s) => (s ? { ...s, teams: [...s.teams, team], currentTeamId: team.id } : s));
        return team;
      },

      getProject,

      createProject: (input) => {
        const meta = FRAMEWORKS[input.framework];
        const teamId = input.teamId ?? currentTeam.id;
        const now = Date.now();

        const project: Project = {
          id: `prj_${randomId(24)}`,
          name: slugify(input.name),
          teamId,
          framework: input.framework,
          gitProvider: input.gitProvider,
          gitRepo: input.gitRepo,
          productionBranch: "main",
          rootDirectory: input.rootDirectory || "./",
          buildCommand: input.buildCommand ?? null,
          outputDirectory: input.outputDirectory ?? null,
          installCommand: input.installCommand ?? null,
          devCommand: null,
          nodeVersion: "22.x",
          createdAt: now,
          domains: [],
          envVars: (input.envVars ?? [])
            .filter((e) => e.key.trim())
            .map((e, i) => ({
              id: `env_${randomId(12)}`,
              key: e.key.trim(),
              value: e.value,
              targets: ["production", "preview", "development"] as EnvVar["targets"],
              type: "plain" as const,
              createdAt: now + i,
              updatedAt: now + i,
            })),
          settings: {
            autoExposeSystemEnvVars: true,
            vercelAuthentication: true,
            passwordProtection: false,
            fluidCompute: true,
            skewProtection: false,
            webAnalytics: false,
            speedInsights: false,
            firewall: true,
            botProtection: false,
            autoAssignCustomDomains: true,
            commentsOnPreview: true,
            directoryListing: false,
            functionRegion: "iad1" as Region,
          },
          favorite: false,
        };

        // Every project gets its free *.vercel.app domain, as on Vercel.
        project.domains = [
          {
            id: `dom_${randomId(12)}`,
            name: `${project.name}.vercel.app`,
            projectId: project.id,
            verified: true,
            isPrimary: true,
            redirectTo: null,
            createdAt: now,
            expiresAt: null,
            registrar: "vercel",
            nameservers: ["ns1.vercel-dns.com", "ns2.vercel-dns.com"],
            configuredCorrectly: true,
            gitBranch: null,
          },
        ];
        void meta;

        const deployment = buildDeployment(project, {
          target: "production",
          source: "import",
          commitMessage: "Initial commit",
        });

        setState((s) =>
          s
            ? {
                ...s,
                projects: [project, ...s.projects],
                deployments: [deployment, ...s.deployments],
                activity: [
                  {
                    id: `act_${randomId(8)}`,
                    ts: now,
                    actor: s.user.name,
                    action: "created project",
                    target: project.name,
                    projectId: project.id,
                    type: "project",
                  },
                  ...s.activity,
                ],
              }
            : s
        );

        runBuild(deployment, project, false);
        return { project, deployment };
      },

      updateProject: (id, patch) =>
        setState((s) =>
          s ? { ...s, projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) } : s
        ),

      updateProjectSettings: (id, patch) =>
        setState((s) =>
          s
            ? {
                ...s,
                projects: s.projects.map((p) =>
                  p.id === id ? { ...p, settings: { ...p.settings, ...patch } } : p
                ),
              }
            : s
        ),

      deleteProject: (id) =>
        setState((s) =>
          s
            ? {
                ...s,
                projects: s.projects.filter((p) => p.id !== id),
                deployments: s.deployments.filter((d) => d.projectId !== id),
              }
            : s
        ),

      toggleFavorite: (id) =>
        setState((s) =>
          s
            ? {
                ...s,
                projects: s.projects.map((p) =>
                  p.id === id ? { ...p, favorite: !p.favorite } : p
                ),
              }
            : s
        ),

      transferProject: (id, teamId) =>
        setState((s) =>
          s ? { ...s, projects: s.projects.map((p) => (p.id === id ? { ...p, teamId } : p)) } : s
        ),

      projectDeployments: (projectId) =>
        state.deployments
          .filter((d) => d.projectId === projectId)
          .sort((a, b) => b.createdAt - a.createdAt),

      getDeployment: (id) => state.deployments.find((d) => d.id === id),

      deploymentLogs: (deployment) => {
        if (deployment.logs.length > 0) return deployment.logs;
        const project = state.projects.find((p) => p.id === deployment.projectId);
        if (!project) return [];
        const raw = generateBuildLog({
          framework: project.framework,
          projectName: project.name,
          repo: project.gitRepo,
          branch: deployment.branch,
          commitSha: deployment.commitSha,
          region: deployment.region,
          seed: hashString(deployment.id),
          fail: deployment.state === "ERROR",
        });
        return materializeLogs(raw, deployment.readyAt ?? deployment.createdAt + deployment.buildDurationMs);
      },

      createDeployment: (projectId, opts = {}) => {
        const project = state.projects.find((p) => p.id === projectId)!;
        const deployment = buildDeployment(project, opts);
        setState((s) => (s ? { ...s, deployments: [deployment, ...s.deployments] } : s));
        runBuild(deployment, project, !!opts.fail);
        return deployment;
      },

      cancelDeployment: (id) => {
        timers.current.get(id)?.forEach(clearTimeout);
        timers.current.delete(id);
        patchDeployment(id, { state: "CANCELED" });
      },

      deleteDeployment: (id) => {
        timers.current.get(id)?.forEach(clearTimeout);
        timers.current.delete(id);
        setState((s) => (s ? { ...s, deployments: s.deployments.filter((d) => d.id !== id) } : s));
      },

      promoteToProduction: (id) =>
        setState((s) => {
          if (!s) return s;
          const target = s.deployments.find((d) => d.id === id);
          if (!target) return s;
          return {
            ...s,
            deployments: s.deployments.map((d) => {
              if (d.id === id) return { ...d, target: "production" as const, current: true };
              if (d.projectId === target.projectId && d.current) return { ...d, current: false };
              return d;
            }),
          };
        }),

      rollbackTo: (id) =>
        setState((s) => {
          if (!s) return s;
          const target = s.deployments.find((d) => d.id === id);
          if (!target) return s;
          return {
            ...s,
            deployments: s.deployments.map((d) => {
              if (d.id === id) return { ...d, current: true, target: "production" as const };
              if (d.projectId === target.projectId && d.current) return { ...d, current: false };
              return d;
            }),
          };
        }),

      addDomain: (projectId, name, opts = {}) => {
        const domain: DomainRecord = {
          id: `dom_${randomId(12)}`,
          name,
          projectId,
          verified: name.endsWith(".vercel.app"),
          isPrimary: false,
          redirectTo: null,
          createdAt: Date.now(),
          expiresAt: null,
          registrar: "external",
          nameservers: ["ns1.vercel-dns.com", "ns2.vercel-dns.com"],
          configuredCorrectly: name.endsWith(".vercel.app"),
          gitBranch: null,
          ...opts,
        };
        setState((s) =>
          s
            ? {
                ...s,
                projects: s.projects.map((p) =>
                  p.id === projectId ? { ...p, domains: [...p.domains, domain] } : p
                ),
              }
            : s
        );
        return domain;
      },

      removeDomain: (projectId, domainId) =>
        setState((s) =>
          s
            ? {
                ...s,
                projects: s.projects.map((p) =>
                  p.id === projectId
                    ? { ...p, domains: p.domains.filter((d) => d.id !== domainId) }
                    : p
                ),
              }
            : s
        ),

      verifyDomain: (projectId, domainId) =>
        setState((s) =>
          s
            ? {
                ...s,
                projects: s.projects.map((p) =>
                  p.id === projectId
                    ? {
                        ...p,
                        domains: p.domains.map((d) =>
                          d.id === domainId
                            ? { ...d, verified: true, configuredCorrectly: true }
                            : d
                        ),
                      }
                    : p
                ),
              }
            : s
        ),

      setPrimaryDomain: (projectId, domainId) =>
        setState((s) =>
          s
            ? {
                ...s,
                projects: s.projects.map((p) =>
                  p.id === projectId
                    ? {
                        ...p,
                        domains: p.domains.map((d) => ({ ...d, isPrimary: d.id === domainId })),
                      }
                    : p
                ),
              }
            : s
        ),

      addEnvVar: (projectId, envVar) =>
        setState((s) =>
          s
            ? {
                ...s,
                projects: s.projects.map((p) =>
                  p.id === projectId
                    ? {
                        ...p,
                        envVars: [
                          {
                            ...envVar,
                            id: `env_${randomId(12)}`,
                            createdAt: Date.now(),
                            updatedAt: Date.now(),
                          },
                          ...p.envVars,
                        ],
                      }
                    : p
                ),
              }
            : s
        ),

      updateEnvVar: (projectId, id, patch) =>
        setState((s) =>
          s
            ? {
                ...s,
                projects: s.projects.map((p) =>
                  p.id === projectId
                    ? {
                        ...p,
                        envVars: p.envVars.map((e) =>
                          e.id === id ? { ...e, ...patch, updatedAt: Date.now() } : e
                        ),
                      }
                    : p
                ),
              }
            : s
        ),

      deleteEnvVar: (projectId, id) =>
        setState((s) =>
          s
            ? {
                ...s,
                projects: s.projects.map((p) =>
                  p.id === projectId
                    ? { ...p, envVars: p.envVars.filter((e) => e.id !== id) }
                    : p
                ),
              }
            : s
        ),

      addAccountDomain: (name) =>
        setState((s) =>
          s
            ? {
                ...s,
                accountDomains: [
                  {
                    id: `dom_${randomId(12)}`,
                    name,
                    projectId: null,
                    verified: false,
                    isPrimary: false,
                    redirectTo: null,
                    createdAt: Date.now(),
                    expiresAt: null,
                    registrar: "external",
                    nameservers: ["ns1.vercel-dns.com", "ns2.vercel-dns.com"],
                    configuredCorrectly: false,
                    gitBranch: null,
                  },
                  ...s.accountDomains,
                ],
              }
            : s
        ),

      removeAccountDomain: (id) =>
        setState((s) =>
          s ? { ...s, accountDomains: s.accountDomains.filter((d) => d.id !== id) } : s
        ),

      toggleIntegration: (id) =>
        setState((s) =>
          s
            ? {
                ...s,
                integrations: s.integrations.map((i) =>
                  i.id === id ? { ...i, installed: !i.installed } : i
                ),
              }
            : s
        ),

      inviteMember: (teamId, email, role) =>
        setState((s) =>
          s
            ? {
                ...s,
                teams: s.teams.map((t) =>
                  t.id === teamId
                    ? {
                        ...t,
                        members: [
                          ...t.members,
                          {
                            id: `usr_${randomId(8)}`,
                            name: email.split("@")[0].replace(/[._]/g, " "),
                            email,
                            role,
                            joinedAt: Date.now(),
                          },
                        ],
                      }
                    : t
                ),
              }
            : s
        ),

      removeMember: (teamId, memberId) =>
        setState((s) =>
          s
            ? {
                ...s,
                teams: s.teams.map((t) =>
                  t.id === teamId
                    ? { ...t, members: t.members.filter((m) => m.id !== memberId) }
                    : t
                ),
              }
            : s
        ),

      updateMemberRole: (teamId, memberId, role) =>
        setState((s) =>
          s
            ? {
                ...s,
                teams: s.teams.map((t) =>
                  t.id === teamId
                    ? {
                        ...t,
                        members: t.members.map((m) => (m.id === memberId ? { ...m, role } : m)),
                      }
                    : t
                ),
              }
            : s
        ),

      updateTeam: (teamId, patch) =>
        setState((s) =>
          s ? { ...s, teams: s.teams.map((t) => (t.id === teamId ? { ...t, ...patch } : t)) } : s
        ),

      resetAll: () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
        setState(createSeedState(Date.now()));
      },
    };

    return store;
  }, [state, ready, runBuild, patchDeployment]);

  if (!value) {
    return <StoreContext.Provider value={null}>{children}</StoreContext.Provider>;
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

/** Safe variant for components that render before the store hydrates. */
export function useStoreSafe(): StoreValue | null {
  return useContext(StoreContext);
}
