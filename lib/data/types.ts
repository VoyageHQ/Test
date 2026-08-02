export type Plan = "hobby" | "pro" | "enterprise";

export type DeploymentState =
  | "QUEUED"
  | "INITIALIZING"
  | "BUILDING"
  | "UPLOADING"
  | "READY"
  | "ERROR"
  | "CANCELED";

export type DeploymentTarget = "production" | "preview";

export type Framework =
  | "nextjs"
  | "react"
  | "svelte"
  | "nuxt"
  | "vue"
  | "astro"
  | "remix"
  | "angular"
  | "gatsby"
  | "hono"
  | "express"
  | "python"
  | "eve"
  | "other";

export type GitProvider = "github" | "gitlab" | "bitbucket";

export type Region =
  | "iad1"
  | "sfo1"
  | "cdg1"
  | "fra1"
  | "hnd1"
  | "syd1"
  | "gru1"
  | "sin1"
  | "cle1"
  | "arn1";

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Member" | "Developer" | "Billing" | "Viewer" | "Contributor";
  joinedAt: number;
}

export interface Team {
  id: string;
  name: string;
  slug: string;
  plan: Plan;
  personal: boolean;
  members: TeamMember[];
  createdAt: number;
}

export interface LogLine {
  id: string;
  ts: number;
  text: string;
  level: "info" | "warn" | "error" | "success" | "dim";
}

export interface RuntimeLog {
  id: string;
  ts: number;
  level: "info" | "warn" | "error";
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "HEAD";
  path: string;
  status: number;
  durationMs: number;
  region: Region;
  message: string;
  requestId: string;
  host: string;
  type: "Edge" | "Function" | "Static" | "Middleware";
  cache: "HIT" | "MISS" | "STALE" | "BYPASS" | "PRERENDER";
}

export interface Deployment {
  id: string;
  projectId: string;
  url: string;
  aliases: string[];
  state: DeploymentState;
  target: DeploymentTarget;
  /** Set when this deployment currently serves the production domain. */
  current: boolean;
  branch: string;
  commitSha: string;
  commitMessage: string;
  authorName: string;
  authorUsername: string;
  createdAt: number;
  readyAt?: number;
  buildDurationMs: number;
  source: "git" | "cli" | "redeploy" | "import";
  logs: LogLine[];
  outputSizeBytes: number;
  region: Region;
  /** Non-fatal build warnings surfaced in the deployment summary. */
  warnings: string[];
  errorMessage?: string;
}

export interface DomainRecord {
  id: string;
  name: string;
  projectId: string | null;
  verified: boolean;
  isPrimary: boolean;
  redirectTo: string | null;
  createdAt: number;
  expiresAt: number | null;
  registrar: "vercel" | "external";
  nameservers: string[];
  configuredCorrectly: boolean;
  gitBranch: string | null;
}

export type EnvTarget = "production" | "preview" | "development";

export interface EnvVar {
  id: string;
  key: string;
  value: string;
  targets: EnvTarget[];
  type: "plain" | "secret" | "sensitive";
  createdAt: number;
  updatedAt: number;
  comment?: string;
}

export interface Project {
  id: string;
  name: string;
  teamId: string;
  framework: Framework;
  gitProvider: GitProvider;
  gitRepo: string;
  productionBranch: string;
  rootDirectory: string;
  buildCommand: string | null;
  outputDirectory: string | null;
  installCommand: string | null;
  devCommand: string | null;
  nodeVersion: string;
  createdAt: number;
  domains: DomainRecord[];
  envVars: EnvVar[];
  /** Feature toggles that map to Vercel's project settings switches. */
  settings: {
    autoExposeSystemEnvVars: boolean;
    vercelAuthentication: boolean;
    passwordProtection: boolean;
    fluidCompute: boolean;
    skewProtection: boolean;
    webAnalytics: boolean;
    speedInsights: boolean;
    firewall: boolean;
    botProtection: boolean;
    autoAssignCustomDomains: boolean;
    commentsOnPreview: boolean;
    directoryListing: boolean;
    functionRegion: Region;
  };
  favorite: boolean;
}

export interface AnalyticsPoint {
  date: string;
  visitors: number;
  pageViews: number;
  bounceRate: number;
}

export interface Integration {
  id: string;
  name: string;
  category: string;
  description: string;
  installed: boolean;
  color: string;
  glyph: string;
}

export interface StorageStore {
  id: string;
  name: string;
  type: "Blob" | "Edge Config" | "Postgres" | "KV" | "Redis";
  region: Region;
  createdAt: number;
  sizeBytes: number;
  reads: number;
  writes: number;
  projects: string[];
}

export interface ActivityEvent {
  id: string;
  ts: number;
  actor: string;
  action: string;
  target: string;
  projectId?: string;
  type: "deployment" | "domain" | "member" | "project" | "settings" | "env";
}

export interface AppState {
  user: User;
  teams: Team[];
  currentTeamId: string;
  projects: Project[];
  deployments: Deployment[];
  storage: StorageStore[];
  integrations: Integration[];
  activity: ActivityEvent[];
  accountDomains: DomainRecord[];
}
