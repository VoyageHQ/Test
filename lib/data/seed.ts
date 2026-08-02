import { generateBuildLog, materializeLogs } from "./build-logs";
import { FRAMEWORKS } from "./frameworks";
import type {
  ActivityEvent,
  AppState,
  Deployment,
  DeploymentState,
  DomainRecord,
  EnvVar,
  Framework,
  GitProvider,
  Integration,
  Project,
  Region,
  RuntimeLog,
  StorageStore,
  Team,
} from "./types";
import { commitSha, seededId, seededRandom } from "../utils";

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

const COMMIT_MESSAGES = [
  "fix: correct edge cache headers on ISR routes",
  "feat: add spend budget alerts to the billing page",
  "chore: bump next to 15.5.4",
  "refactor: extract deployment status badge into shared ui",
  "fix: prevent hydration mismatch in theme provider",
  "feat(analytics): add referrer breakdown table",
  "perf: memoize the project list filter",
  "docs: document the AI Gateway fallback order",
  "fix: handle empty state when a team has no projects",
  "feat: streaming build logs over SSE",
  "test: cover the domain verification flow",
  "style: align dashboard grid gutters with Geist spacing",
  "fix: debounce the command menu search input",
  "feat: rolling releases UI behind a flag",
  "chore(deps): update tailwindcss to 4.1.14",
  "fix: rollback should re-alias the production domain",
  "feat: add Speed Insights p75 chart",
  "fix: 404 on preview deployments with custom root directory",
];

const AUTHORS = [
  { name: "Jordan Reyes", username: "jreyes" },
  { name: "Priya Nair", username: "pnair" },
  { name: "Sam Okafor", username: "sokafor" },
  { name: "Alex Chen", username: "achen" },
  { name: "Maya Lindqvist", username: "mlindqvist" },
  { name: "Diego Ferreira", username: "dferreira" },
];

const BRANCHES = [
  "main",
  "feat/streaming-logs",
  "fix/edge-cache",
  "chore/deps",
  "feat/billing-budgets",
  "refactor/ui-primitives",
];

const REGIONS: Region[] = ["iad1", "sfo1", "cdg1", "fra1", "hnd1", "syd1", "gru1", "sin1"];

interface ProjectSpec {
  name: string;
  framework: Framework;
  repo: string;
  provider: GitProvider;
  domains: string[];
  deployCount: number;
  favorite?: boolean;
  /** Index into the deployment list that should be an ERROR build. */
  failAt?: number;
}

const PROJECT_SPECS: ProjectSpec[] = [
  {
    name: "acme-storefront",
    framework: "nextjs",
    repo: "acme-inc/storefront",
    provider: "github",
    domains: ["acme.com", "www.acme.com", "shop.acme.com"],
    deployCount: 14,
    favorite: true,
    failAt: 4,
  },
  {
    name: "acme-docs",
    framework: "nextjs",
    repo: "acme-inc/docs",
    provider: "github",
    domains: ["docs.acme.com"],
    deployCount: 9,
    favorite: true,
  },
  {
    name: "acme-marketing",
    framework: "astro",
    repo: "acme-inc/marketing",
    provider: "github",
    domains: ["hello.acme.com"],
    deployCount: 7,
  },
  {
    name: "support-agent",
    framework: "eve",
    repo: "acme-inc/support-agent",
    provider: "github",
    domains: [],
    deployCount: 11,
    failAt: 2,
  },
  {
    name: "acme-api",
    framework: "hono",
    repo: "acme-inc/api",
    provider: "github",
    domains: ["api.acme.com"],
    deployCount: 6,
  },
  {
    name: "design-system",
    framework: "react",
    repo: "acme-inc/design-system",
    provider: "github",
    domains: [],
    deployCount: 5,
  },
  {
    name: "acme-blog",
    framework: "svelte",
    repo: "acme-inc/blog",
    provider: "gitlab",
    domains: ["blog.acme.com"],
    deployCount: 8,
  },
  {
    name: "internal-dashboard",
    framework: "nextjs",
    repo: "acme-inc/internal-dashboard",
    provider: "github",
    domains: [],
    deployCount: 12,
  },
  {
    name: "pricing-experiments",
    framework: "remix",
    repo: "acme-inc/pricing-experiments",
    provider: "github",
    domains: [],
    deployCount: 4,
  },
  {
    name: "ml-inference",
    framework: "python",
    repo: "acme-inc/ml-inference",
    provider: "github",
    domains: ["infer.acme.com"],
    deployCount: 6,
  },
];

function makeEnvVars(seed: number, now: number): EnvVar[] {
  const rand = seededRandom(seed);
  const defs: Array<[string, string, EnvVar["type"], EnvVar["targets"]]> = [
    ["DATABASE_URL", "postgres://user:••••••••@db.neon.tech/main", "secret", ["production", "preview", "development"]],
    ["NEXT_PUBLIC_SITE_URL", "https://acme.com", "plain", ["production"]],
    ["AI_GATEWAY_API_KEY", "vck_••••••••••••••••••••••", "sensitive", ["production", "preview"]],
    ["STRIPE_SECRET_KEY", "sk_live_••••••••••••••••", "secret", ["production"]],
    ["REDIS_URL", "redis://default:••••••@upstash.io:6379", "secret", ["production", "preview"]],
    ["NEXT_PUBLIC_ANALYTICS_ID", "prj_9fJk2mQ", "plain", ["production", "preview", "development"]],
    ["SENTRY_DSN", "https://••••••@o1.ingest.sentry.io/1", "secret", ["production"]],
    ["FEATURE_ROLLING_RELEASES", "1", "plain", ["preview", "development"]],
  ];
  const count = 3 + Math.floor(rand() * 5);
  return defs.slice(0, count).map(([key, value, type, targets], i) => ({
    id: `env_${seededId(seed + i, 12)}`,
    key,
    value,
    type,
    targets,
    createdAt: now - (20 + i * 3) * DAY,
    updatedAt: now - (2 + i) * DAY,
    comment: i === 0 ? "Primary Neon branch" : undefined,
  }));
}

function makeDomains(spec: ProjectSpec, projectId: string, seed: number, now: number): DomainRecord[] {
  return spec.domains.map((name, i) => ({
    id: `dom_${seededId(seed + i, 12)}`,
    name,
    projectId,
    verified: true,
    isPrimary: i === 0,
    redirectTo: name.startsWith("www.") ? name.replace("www.", "") : null,
    createdAt: now - (60 - i * 4) * DAY,
    expiresAt: i === 0 ? now + 280 * DAY : null,
    registrar: i === 0 ? "vercel" : "external",
    nameservers: ["ns1.vercel-dns.com", "ns2.vercel-dns.com"],
    configuredCorrectly: true,
    gitBranch: null,
  }));
}

function makeDeployments(spec: ProjectSpec, project: Project, baseSeed: number, now: number): Deployment[] {
  const out: Deployment[] = [];
  let cursor = now - 40 * MIN;

  for (let i = 0; i < spec.deployCount; i++) {
    const seed = baseSeed + i * 977;
    const rand = seededRandom(seed);
    const failed = spec.failAt === i;
    const isProd = i === 0 || (!failed && rand() > 0.62);
    // Preview deployments never come from the production branch.
    const previewBranches = BRANCHES.filter((b) => b !== project.productionBranch);
    const branch = isProd
      ? project.productionBranch
      : previewBranches[Math.floor(rand() * previewBranches.length)];
    const author = AUTHORS[Math.floor(rand() * AUTHORS.length)];
    const region = REGIONS[Math.floor(rand() * REGIONS.length)];
    const sha = commitSha(seed);
    const buildMs = Math.floor(25_000 + rand() * 95_000);
    const state: DeploymentState = failed ? "ERROR" : "READY";
    const createdAt = cursor;
    const readyAt = createdAt + buildMs;

    const raw = generateBuildLog({
      framework: project.framework,
      projectName: project.name,
      repo: spec.repo,
      branch,
      commitSha: sha,
      region,
      seed,
      fail: failed,
    });

    const shortId = seededId(seed, 9).toLowerCase();
    const primary = project.domains.find((d) => d.isPrimary);

    out.push({
      id: `dpl_${seededId(seed + 1, 24)}`,
      projectId: project.id,
      url: `${project.name}-${shortId}-${project.teamId.slice(0, 6)}.vercel.app`,
      aliases:
        isProd && !failed
          ? [
              `${project.name}.vercel.app`,
              `${project.name}-git-${branch.replace(/\//g, "-")}.vercel.app`,
              ...(primary ? [primary.name] : []),
            ]
          : [`${project.name}-git-${branch.replace(/\//g, "-")}.vercel.app`],
      state,
      target: isProd ? "production" : "preview",
      current: false,
      branch,
      commitSha: sha,
      commitMessage: COMMIT_MESSAGES[Math.floor(rand() * COMMIT_MESSAGES.length)],
      authorName: author.name,
      authorUsername: author.username,
      createdAt,
      readyAt: failed ? undefined : readyAt,
      buildDurationMs: buildMs,
      source: rand() > 0.85 ? "cli" : "git",
      logs: materializeLogs(raw, failed ? createdAt + buildMs : readyAt),
      outputSizeBytes: Math.floor(1.2e6 + rand() * 4.4e7),
      region,
      warnings: rand() > 0.7 ? ["Ignoring build cache because the lockfile changed"] : [],
      errorMessage: failed ? 'Command "npm run build" exited with 1' : undefined,
    });

    // Deployments get progressively older as we walk down the list.
    cursor -= Math.floor(2 * HOUR + rand() * 22 * HOUR);
  }

  // The newest successful production deployment serves production.
  const currentProd = out.find((d) => d.target === "production" && d.state === "READY");
  if (currentProd) currentProd.current = true;

  return out;
}

const INTEGRATIONS: Integration[] = [
  { id: "neon", name: "Neon", category: "Storage", description: "Serverless Postgres with branching.", installed: true, color: "#00E599", glyph: "N" },
  { id: "upstash", name: "Upstash", category: "Storage", description: "Serverless Redis and Kafka.", installed: true, color: "#00C98D", glyph: "U" },
  { id: "supabase", name: "Supabase", category: "Storage", description: "Postgres, auth, and storage.", installed: false, color: "#3ECF8E", glyph: "S" },
  { id: "sentry", name: "Sentry", category: "Monitoring", description: "Error tracking and performance monitoring.", installed: true, color: "#362D59", glyph: "S" },
  { id: "checkly", name: "Checkly", category: "Monitoring", description: "Synthetic monitoring for your deployments.", installed: false, color: "#4C6EF5", glyph: "C" },
  { id: "sanity", name: "Sanity", category: "CMS", description: "Structured content platform.", installed: false, color: "#F03E2F", glyph: "S" },
  { id: "contentful", name: "Contentful", category: "CMS", description: "Headless content management.", installed: false, color: "#2478CC", glyph: "C" },
  { id: "stripe", name: "Stripe", category: "Commerce", description: "Payments and billing.", installed: true, color: "#635BFF", glyph: "S" },
  { id: "shopify", name: "Shopify", category: "Commerce", description: "Headless commerce backend.", installed: false, color: "#95BF47", glyph: "S" },
  { id: "clerk", name: "Clerk", category: "Authentication", description: "Drop-in auth for React apps.", installed: false, color: "#6C47FF", glyph: "C" },
  { id: "auth0", name: "Auth0", category: "Authentication", description: "Identity platform for developers.", installed: false, color: "#EB5424", glyph: "A" },
  { id: "slack", name: "Slack", category: "Productivity", description: "Deployment notifications in Slack.", installed: true, color: "#4A154B", glyph: "S" },
  { id: "linear", name: "Linear", category: "Productivity", description: "Link deployments to Linear issues.", installed: false, color: "#5E6AD2", glyph: "L" },
  { id: "datadog", name: "Datadog", category: "Monitoring", description: "Log drains and APM.", installed: false, color: "#632CA6", glyph: "D" },
  { id: "coderabbit", name: "CodeRabbit", category: "Code Review", description: "AI-powered pull request reviews.", installed: false, color: "#FF570A", glyph: "C" },
  { id: "cron-job", name: "Cron Jobs", category: "DevTools", description: "Schedule serverless function invocations.", installed: true, color: "#0070F3", glyph: "C" },
];

export function createSeedState(now: number = Date.now()): AppState {
  const personalTeam: Team = {
    id: "team_personal_dspicer",
    name: "Daniel Spicer",
    slug: "daniel-spicer",
    plan: "hobby",
    personal: true,
    createdAt: now - 420 * DAY,
    members: [
      { id: "usr_1", name: "Daniel Spicer", email: "danielspicer1509@gmail.com", role: "Owner", joinedAt: now - 420 * DAY },
    ],
  };

  const acmeTeam: Team = {
    id: "team_acme_9fJk2mQ",
    name: "Acme Inc",
    slug: "acme-inc",
    plan: "pro",
    personal: false,
    createdAt: now - 310 * DAY,
    members: [
      { id: "usr_1", name: "Daniel Spicer", email: "danielspicer1509@gmail.com", role: "Owner", joinedAt: now - 310 * DAY },
      { id: "usr_2", name: "Jordan Reyes", email: "jordan@acme.com", role: "Member", joinedAt: now - 280 * DAY },
      { id: "usr_3", name: "Priya Nair", email: "priya@acme.com", role: "Member", joinedAt: now - 240 * DAY },
      { id: "usr_4", name: "Sam Okafor", email: "sam@acme.com", role: "Developer", joinedAt: now - 190 * DAY },
      { id: "usr_5", name: "Alex Chen", email: "alex@acme.com", role: "Viewer", joinedAt: now - 90 * DAY },
      { id: "usr_6", name: "Maya Lindqvist", email: "maya@acme.com", role: "Billing", joinedAt: now - 60 * DAY },
    ],
  };

  const labsTeam: Team = {
    id: "team_labs_2Kd8xQz",
    name: "Acme Labs",
    slug: "acme-labs",
    plan: "enterprise",
    personal: false,
    createdAt: now - 120 * DAY,
    members: [
      { id: "usr_1", name: "Daniel Spicer", email: "danielspicer1509@gmail.com", role: "Owner", joinedAt: now - 120 * DAY },
      { id: "usr_3", name: "Priya Nair", email: "priya@acme.com", role: "Member", joinedAt: now - 110 * DAY },
    ],
  };

  const teams = [acmeTeam, personalTeam, labsTeam];

  const projects: Project[] = [];
  const deployments: Deployment[] = [];

  PROJECT_SPECS.forEach((spec, idx) => {
    const seed = 1000 + idx * 7919;
    const meta = FRAMEWORKS[spec.framework];
    const projectId = `prj_${seededId(seed, 24)}`;
    // Two projects live on the enterprise team so team switching has real effect.
    const teamId = idx >= 8 ? labsTeam.id : acmeTeam.id;

    const project: Project = {
      id: projectId,
      name: spec.name,
      teamId,
      framework: spec.framework,
      gitProvider: spec.provider,
      gitRepo: spec.repo,
      productionBranch: "main",
      rootDirectory: "./",
      buildCommand: null,
      outputDirectory: null,
      installCommand: null,
      devCommand: null,
      nodeVersion: "22.x",
      createdAt: now - (300 - idx * 18) * DAY,
      domains: [],
      envVars: makeEnvVars(seed + 33, now),
      settings: {
        autoExposeSystemEnvVars: true,
        vercelAuthentication: true,
        passwordProtection: false,
        fluidCompute: true,
        skewProtection: idx % 3 === 0,
        webAnalytics: idx % 2 === 0,
        speedInsights: idx % 2 === 0,
        firewall: true,
        botProtection: idx % 4 === 0,
        autoAssignCustomDomains: true,
        commentsOnPreview: true,
        directoryListing: false,
        functionRegion: REGIONS[idx % REGIONS.length],
      },
      favorite: !!spec.favorite,
    };

    project.domains = makeDomains(spec, projectId, seed + 11, now);
    void meta;
    projects.push(project);
    deployments.push(...makeDeployments(spec, project, seed, now));
  });

  const storage: StorageStore[] = [
    { id: "store_blob_1", name: "acme-assets", type: "Blob", region: "iad1", createdAt: now - 140 * DAY, sizeBytes: 4.2e9, reads: 1_284_920, writes: 18_402, projects: ["acme-storefront", "acme-marketing"] },
    { id: "store_edge_1", name: "feature-flags", type: "Edge Config", region: "iad1", createdAt: now - 96 * DAY, sizeBytes: 24_812, reads: 9_842_100, writes: 412, projects: ["acme-storefront", "internal-dashboard"] },
    { id: "store_pg_1", name: "acme-primary", type: "Postgres", region: "iad1", createdAt: now - 210 * DAY, sizeBytes: 1.8e9, reads: 8_412_004, writes: 1_204_882, projects: ["acme-api", "internal-dashboard"] },
    { id: "store_kv_1", name: "session-cache", type: "Redis", region: "fra1", createdAt: now - 72 * DAY, sizeBytes: 148e6, reads: 22_401_882, writes: 4_102_009, projects: ["acme-storefront", "acme-api"] },
  ];

  const activity: ActivityEvent[] = deployments
    .slice(0, 24)
    .map((d, i) => ({
      id: `act_${i}`,
      ts: d.createdAt,
      actor: d.authorName,
      action:
        d.state === "ERROR"
          ? "failed to deploy"
          : d.target === "production"
            ? "deployed to production"
            : "created a preview deployment for",
      target: projects.find((p) => p.id === d.projectId)?.name ?? "",
      projectId: d.projectId,
      type: "deployment" as const,
    }))
    .sort((a, b) => b.ts - a.ts);

  const accountDomains: DomainRecord[] = [
    {
      id: "dom_acct_1",
      name: "acme.com",
      projectId: projects[0].id,
      verified: true,
      isPrimary: true,
      redirectTo: null,
      createdAt: now - 300 * DAY,
      expiresAt: now + 280 * DAY,
      registrar: "vercel",
      nameservers: ["ns1.vercel-dns.com", "ns2.vercel-dns.com"],
      configuredCorrectly: true,
      gitBranch: null,
    },
    {
      id: "dom_acct_2",
      name: "acme.dev",
      projectId: null,
      verified: true,
      isPrimary: false,
      redirectTo: "acme.com",
      createdAt: now - 180 * DAY,
      expiresAt: now + 190 * DAY,
      registrar: "vercel",
      nameservers: ["ns1.vercel-dns.com", "ns2.vercel-dns.com"],
      configuredCorrectly: true,
      gitBranch: null,
    },
    {
      id: "dom_acct_3",
      name: "acmelabs.io",
      projectId: null,
      verified: false,
      isPrimary: false,
      redirectTo: null,
      createdAt: now - 3 * DAY,
      expiresAt: null,
      registrar: "external",
      nameservers: ["ns1.digitalocean.com", "ns2.digitalocean.com"],
      configuredCorrectly: false,
      gitBranch: null,
    },
  ];

  return {
    user: {
      id: "usr_1",
      name: "Daniel Spicer",
      username: "danielspicer",
      email: "danielspicer1509@gmail.com",
    },
    teams,
    currentTeamId: acmeTeam.id,
    projects,
    deployments,
    storage,
    integrations: INTEGRATIONS,
    activity,
    accountDomains,
  };
}

/* ------------------------------------------------------------ Runtime logs */

const PATHS = [
  "/",
  "/api/deployments",
  "/api/projects",
  "/dashboard",
  "/products/hoodie",
  "/api/checkout",
  "/blog/edge-functions",
  "/_next/static/chunks/main.js",
  "/api/auth/session",
  "/pricing",
  "/api/webhooks/stripe",
  "/docs/getting-started",
];

const MESSAGES = [
  "Request completed",
  "Cache miss, revalidating",
  "Streaming response started",
  "Upstream responded in 84ms",
  "ISR revalidation queued",
  "Function invocation succeeded",
  "Rate limit check passed",
  "Firewall rule matched: allow",
];

const ERROR_MESSAGES = [
  "Error: connect ETIMEDOUT 10.0.4.19:5432",
  "TypeError: Cannot read properties of undefined (reading 'id')",
  "Error: The Serverless Function exceeded the 10s timeout",
  "FetchError: request to https://api.upstream.io failed",
];

export function generateRuntimeLogs(projectId: string, count: number, now: number): RuntimeLog[] {
  const rand = seededRandom(Math.abs(projectId.length * 7919) + count);
  const out: RuntimeLog[] = [];
  let ts = now;

  for (let i = 0; i < count; i++) {
    const roll = rand();
    const path = PATHS[Math.floor(rand() * PATHS.length)];
    // Static assets are always cached GETs — never a failing mutation.
    const isStatic = path.startsWith("/_next");
    const isError = !isStatic && roll > 0.93;
    const isWarn = !isStatic && !isError && roll > 0.84;
    const status = isError ? (rand() > 0.5 ? 500 : 502) : isWarn ? 404 : rand() > 0.9 ? 304 : 200;
    const method = isStatic
      ? ("GET" as const)
      : (["GET", "GET", "GET", "POST", "PUT", "DELETE"] as const)[Math.floor(rand() * 6)];

    out.push({
      id: `rlog_${i}_${projectId.slice(-6)}`,
      ts,
      level: isError ? "error" : isWarn ? "warn" : "info",
      method,
      path,
      status,
      durationMs: Math.floor(4 + rand() * (isError ? 9000 : 780)),
      region: REGIONS[Math.floor(rand() * REGIONS.length)],
      message: isError
        ? ERROR_MESSAGES[Math.floor(rand() * ERROR_MESSAGES.length)]
        : MESSAGES[Math.floor(rand() * MESSAGES.length)],
      requestId: seededId(i * 31 + 7, 16).toLowerCase(),
      host: "acme.com",
      type: path.startsWith("/api")
        ? "Function"
        : path.startsWith("/_next")
          ? "Static"
          : rand() > 0.8
            ? "Edge"
            : "Function",
      cache: path.startsWith("/_next")
        ? "HIT"
        : (["MISS", "HIT", "STALE", "BYPASS", "PRERENDER"] as const)[Math.floor(rand() * 5)],
    });

    ts -= Math.floor(rand() * 40_000) + 1200;
  }

  return out;
}

/* -------------------------------------------------------------- Analytics */

export interface AnalyticsBundle {
  series: { date: string; visitors: number; pageViews: number }[];
  topPages: { path: string; views: number; pct: number }[];
  referrers: { source: string; views: number; pct: number }[];
  countries: { code: string; name: string; flag: string; views: number; pct: number }[];
  devices: { name: string; views: number; pct: number }[];
  browsers: { name: string; views: number; pct: number }[];
  os: { name: string; views: number; pct: number }[];
  totals: { visitors: number; pageViews: number; bounceRate: number; avgDuration: number };
}

const COUNTRIES = [
  { code: "US", name: "United States", flag: "🇺🇸", weight: 34 },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", weight: 12 },
  { code: "DE", name: "Germany", flag: "🇩🇪", weight: 10 },
  { code: "IN", name: "India", flag: "🇮🇳", weight: 9 },
  { code: "BR", name: "Brazil", flag: "🇧🇷", weight: 7 },
  { code: "FR", name: "France", flag: "🇫🇷", weight: 6 },
  { code: "CA", name: "Canada", flag: "🇨🇦", weight: 6 },
  { code: "JP", name: "Japan", flag: "🇯🇵", weight: 5 },
  { code: "AU", name: "Australia", flag: "🇦🇺", weight: 4 },
  { code: "NL", name: "Netherlands", flag: "🇳🇱", weight: 4 },
  { code: "SE", name: "Sweden", flag: "🇸🇪", weight: 3 },
];

const REFERRERS = [
  { source: "Direct", weight: 38 },
  { source: "google.com", weight: 22 },
  { source: "x.com", weight: 11 },
  { source: "github.com", weight: 9 },
  { source: "news.ycombinator.com", weight: 7 },
  { source: "linkedin.com", weight: 5 },
  { source: "reddit.com", weight: 4 },
  { source: "bing.com", weight: 2 },
  { source: "duckduckgo.com", weight: 2 },
];

export function generateAnalytics(projectId: string, days: number, now: number): AnalyticsBundle {
  const rand = seededRandom(Math.abs(projectId.length * 104729) + days);
  const series: { date: string; visitors: number; pageViews: number }[] = [];

  let base = 2400 + rand() * 6000;
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now - i * DAY);
    const dow = d.getDay();
    // Weekend traffic dips, matching a typical B2B traffic shape.
    const weekend = dow === 0 || dow === 6 ? 0.62 : 1;
    const drift = 0.94 + rand() * 0.14;
    base = base * drift;
    const visitors = Math.max(120, Math.floor(base * weekend));
    series.push({
      date: d.toISOString().slice(0, 10),
      visitors,
      pageViews: Math.floor(visitors * (2.1 + rand() * 1.6)),
    });
  }

  const totalViews = series.reduce((s, p) => s + p.pageViews, 0);
  const totalVisitors = series.reduce((s, p) => s + p.visitors, 0);

  const pageWeights = [
    { path: "/", w: 28 },
    { path: "/pricing", w: 14 },
    { path: "/products/hoodie", w: 11 },
    { path: "/blog/edge-functions", w: 9 },
    { path: "/docs/getting-started", w: 8 },
    { path: "/dashboard", w: 7 },
    { path: "/about", w: 6 },
    { path: "/blog", w: 5 },
    { path: "/contact", w: 4 },
    { path: "/changelog", w: 4 },
  ];

  const distribute = <T extends { w?: number; weight?: number }>(items: T[], total: number) => {
    const sum = items.reduce((s, x) => s + (x.w ?? x.weight ?? 0), 0);
    return items.map((x) => {
      const wt = x.w ?? x.weight ?? 0;
      return { views: Math.floor((wt / sum) * total), pct: +((wt / sum) * 100).toFixed(1) };
    });
  };

  const pageStats = distribute(pageWeights, totalViews);
  const refStats = distribute(REFERRERS, totalViews);
  const countryStats = distribute(COUNTRIES, totalViews);

  const devicesRaw = [
    { name: "Desktop", w: 62 },
    { name: "Mobile", w: 33 },
    { name: "Tablet", w: 5 },
  ];
  const browsersRaw = [
    { name: "Chrome", w: 58 },
    { name: "Safari", w: 21 },
    { name: "Firefox", w: 9 },
    { name: "Edge", w: 8 },
    { name: "Arc", w: 4 },
  ];
  const osRaw = [
    { name: "macOS", w: 41 },
    { name: "Windows", w: 28 },
    { name: "iOS", w: 15 },
    { name: "Android", w: 11 },
    { name: "Linux", w: 5 },
  ];

  const devStats = distribute(devicesRaw, totalViews);
  const browserStats = distribute(browsersRaw, totalViews);
  const osStats = distribute(osRaw, totalViews);

  return {
    series,
    topPages: pageWeights.map((p, i) => ({ path: p.path, ...pageStats[i] })),
    referrers: REFERRERS.map((r, i) => ({ source: r.source, ...refStats[i] })),
    countries: COUNTRIES.map((c, i) => ({ code: c.code, name: c.name, flag: c.flag, ...countryStats[i] })),
    devices: devicesRaw.map((d, i) => ({ name: d.name, ...devStats[i] })),
    browsers: browsersRaw.map((b, i) => ({ name: b.name, ...browserStats[i] })),
    os: osRaw.map((o, i) => ({ name: o.name, ...osStats[i] })),
    totals: {
      visitors: totalVisitors,
      pageViews: totalViews,
      bounceRate: +(32 + rand() * 18).toFixed(1),
      avgDuration: Math.floor(64 + rand() * 180),
    },
  };
}

/* ---------------------------------------------------------- Speed Insights */

export interface SpeedInsights {
  score: number;
  metrics: { key: string; label: string; value: number; unit: string; good: number; poor: number; p75: number }[];
  history: { date: string; score: number }[];
}

export function generateSpeedInsights(projectId: string, days: number, now: number): SpeedInsights {
  const rand = seededRandom(Math.abs(projectId.length * 15485863) + days);
  const history: { date: string; score: number }[] = [];
  let score = 82 + rand() * 12;
  for (let i = days - 1; i >= 0; i--) {
    score = Math.min(99, Math.max(58, score + (rand() - 0.48) * 6));
    history.push({ date: new Date(now - i * DAY).toISOString().slice(0, 10), score: Math.round(score) });
  }

  return {
    score: Math.round(score),
    history,
    metrics: [
      { key: "lcp", label: "Largest Contentful Paint", value: +(0.9 + rand() * 1.8).toFixed(2), unit: "s", good: 2.5, poor: 4, p75: +(1.2 + rand() * 1.4).toFixed(2) },
      { key: "cls", label: "Cumulative Layout Shift", value: +(rand() * 0.16).toFixed(3), unit: "", good: 0.1, poor: 0.25, p75: +(rand() * 0.12).toFixed(3) },
      { key: "inp", label: "Interaction to Next Paint", value: Math.floor(80 + rand() * 260), unit: "ms", good: 200, poor: 500, p75: Math.floor(120 + rand() * 180) },
      { key: "fcp", label: "First Contentful Paint", value: +(0.5 + rand() * 1.2).toFixed(2), unit: "s", good: 1.8, poor: 3, p75: +(0.8 + rand() * 0.9).toFixed(2) },
      { key: "ttfb", label: "Time to First Byte", value: Math.floor(60 + rand() * 420), unit: "ms", good: 800, poor: 1800, p75: Math.floor(120 + rand() * 300) },
    ],
  };
}
