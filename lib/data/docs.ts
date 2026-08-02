export interface DocNavItem {
  title: string;
  slug: string;
  badge?: string;
}

export interface DocNavSection {
  title: string;
  items: DocNavItem[];
}

export const DOCS_NAV: DocNavSection[] = [
  {
    title: "Getting Started",
    items: [
      { title: "Introduction", slug: "" },
      { title: "Import an existing project", slug: "getting-started/import" },
      { title: "Use a template", slug: "getting-started/template" },
      { title: "Projects and deployments", slug: "getting-started/projects-deployments" },
      { title: "Add a domain", slug: "getting-started/add-a-domain" },
      { title: "Next steps", slug: "getting-started/next-steps" },
    ],
  },
  {
    title: "Frameworks",
    items: [
      { title: "Next.js", slug: "frameworks/nextjs" },
      { title: "SvelteKit", slug: "frameworks/sveltekit" },
      { title: "Nuxt", slug: "frameworks/nuxt" },
      { title: "Astro", slug: "frameworks/astro" },
      { title: "Remix", slug: "frameworks/remix" },
      { title: "More frameworks", slug: "frameworks" },
    ],
  },
  {
    title: "Builds",
    items: [
      { title: "Configuring a build", slug: "builds/configure-a-build" },
      { title: "Build features", slug: "builds/build-features" },
      { title: "Managing builds", slug: "builds/managing-builds" },
      { title: "Build queues", slug: "builds/build-queues" },
    ],
  },
  {
    title: "Deployments",
    items: [
      { title: "Overview", slug: "deployments" },
      { title: "Environments", slug: "deployments/environments" },
      { title: "Preview deployments", slug: "deployments/preview-deployments" },
      { title: "Production deployments", slug: "deployments/production" },
      { title: "Rolling releases", slug: "rolling-releases" },
      { title: "Instant rollback", slug: "instant-rollback" },
      { title: "Claim deployments", slug: "deployments/claim-deployments" },
      { title: "Git integration", slug: "git" },
    ],
  },
  {
    title: "Domains",
    items: [
      { title: "Working with domains", slug: "domains" },
      { title: "Adding a domain", slug: "domains/add-a-domain" },
      { title: "Managing DNS records", slug: "domains/managing-dns-records" },
      { title: "SSL certificates", slug: "domains/ssl" },
      { title: "Redirects", slug: "domains/redirects" },
    ],
  },
  {
    title: "Functions",
    items: [
      { title: "Overview", slug: "functions" },
      { title: "Fluid compute", slug: "fluid-compute" },
      { title: "Runtimes", slug: "functions/runtimes" },
      { title: "Python runtime", slug: "functions/runtimes/python" },
      { title: "Streaming", slug: "functions/streaming" },
      { title: "Configuring functions", slug: "functions/configuring-functions" },
      { title: "Routing Middleware", slug: "routing-middleware" },
    ],
  },
  {
    title: "CDN",
    items: [
      { title: "Overview", slug: "cdn" },
      { title: "Caching", slug: "cdn/caching" },
      { title: "Incremental Static Regeneration", slug: "incremental-static-regeneration" },
      { title: "Image Optimization", slug: "image-optimization" },
      { title: "Edge network", slug: "cdn/edge-network" },
    ],
  },
  {
    title: "Agent Stack",
    items: [
      { title: "AI Gateway", slug: "ai-gateway" },
      { title: "AI SDK", slug: "ai-sdk" },
      { title: "eve", slug: "eve", badge: "New" },
      { title: "Sandbox", slug: "sandbox" },
      { title: "Workflows", slug: "workflows" },
      { title: "MCP servers", slug: "mcp" },
      { title: "Agent resources", slug: "agent-resources" },
    ],
  },
  {
    title: "Storage",
    items: [
      { title: "Overview", slug: "storage" },
      { title: "Blob", slug: "vercel-blob" },
      { title: "Edge Config", slug: "edge-config" },
      { title: "Marketplace databases", slug: "storage/marketplace" },
    ],
  },
  {
    title: "Observability",
    items: [
      { title: "Overview", slug: "observability" },
      { title: "Runtime logs", slug: "runtime-logs" },
      { title: "Web Analytics", slug: "analytics" },
      { title: "Speed Insights", slug: "speed-insights" },
      { title: "Log drains", slug: "log-drains" },
    ],
  },
  {
    title: "Security",
    items: [
      { title: "Overview", slug: "security" },
      { title: "DDoS Mitigation", slug: "security/ddos-mitigation" },
      { title: "Web Application Firewall", slug: "vercel-firewall/vercel-waf" },
      { title: "Bot Management", slug: "bot-management" },
      { title: "BotID", slug: "botid" },
      { title: "Deployment Protection", slug: "deployment-protection" },
      { title: "Passport", slug: "passport" },
      { title: "Role-based access control", slug: "rbac" },
    ],
  },
  {
    title: "Collaboration",
    items: [
      { title: "Vercel Toolbar", slug: "vercel-toolbar" },
      { title: "Comments", slug: "comments" },
      { title: "Draft Mode", slug: "draft-mode" },
      { title: "Microfrontends", slug: "microfrontends" },
      { title: "Monorepos", slug: "monorepos/turborepo" },
    ],
  },
  {
    title: "Reference",
    items: [
      { title: "Vercel CLI", slug: "cli" },
      { title: "REST API", slug: "rest-api" },
      { title: "vercel.json", slug: "project-configuration" },
      { title: "Environment variables", slug: "environment-variables" },
      { title: "Limits", slug: "limits" },
      { title: "Containers", slug: "containers" },
    ],
  },
];

/* --------------------------------------------------------------- Content */

export const DOC_CONTENT: Record<string, string> = {
  "": `# Vercel Documentation

Connect your [Git repository](/docs/git) to deploy on every push, with [automatic preview environments](/docs/deployments/environments) for testing changes before production.

## Build with AI

**AI Gateway** — Access hundreds of models through one endpoint with budgets, fallbacks, and monitoring. [Learn more](/docs/ai-gateway)

**eve** — A filesystem-first framework for building durable backend AI agents. [Learn more](/docs/eve)

**Sandbox** — Run untrusted code in secure, ephemeral execution environments. [Learn more](/docs/sandbox)

## Build your applications

Use one or more of the following tools depending on what you are building:

- **[Next.js](/docs/frameworks/nextjs)** — Build full-stack applications with Next.js or any supported framework.
- **[Functions](/docs/functions)** — API routes with Fluid compute, active CPU, and provisioned memory.
- **[Routing Middleware](/docs/routing-middleware)** — Run code before a request is processed.
- **[Incremental Static Regeneration](/docs/incremental-static-regeneration)** — Regenerate pages on a schedule or on demand.
- **[Image Optimization](/docs/image-optimization)** — Optimize images automatically for every device.

## Deploy in seconds

\`\`\`bash
npm i -g vercel
vercel deploy
\`\`\`

Your first deployment produces a unique URL. Every subsequent push creates a new immutable deployment, so you can always roll back.

## Secure your applications

- **[Deployment Protection](/docs/deployment-protection)** — Protect applications from unauthorized access.
- **[Configurable WAF](/docs/vercel-firewall/vercel-waf)** — Custom rules against attacks, scrapers, and unwanted traffic.
- **[BotID](/docs/botid)** — An invisible CAPTCHA that stops sophisticated bots without challenges.
- **[Platform DDoS Mitigation](/docs/security/ddos-mitigation)** — Always-on, no configuration required.

> New to Vercel? Start with [Import an existing project](/docs/getting-started/import) to get something live in under a minute.`,

  "getting-started/import": `# Import an existing project

Import a Git repository to create a Vercel project. Vercel detects your framework, applies the right build settings, and gives you a production URL.

## Before you begin

- A repository on GitHub, GitLab, or Bitbucket
- A Vercel account

## Import from the dashboard

1. From your dashboard, select **Add New… → Project**.
2. Choose the Git provider that hosts your repository.
3. Select the repository you want to import.
4. Review the detected framework preset and build settings.
5. Add any environment variables your build needs.
6. Select **Deploy**.

Your first deployment starts immediately. Build logs stream in real time, and the deployment becomes available at a unique URL when it finishes.

## Configure build settings

Vercel infers these from your framework, but you can override any of them:

| Setting | Description |
| --- | --- |
| Build Command | The command that produces your production output |
| Output Directory | Directory containing the build output |
| Install Command | Command used to install dependencies |
| Root Directory | Subdirectory to treat as the project root, for monorepos |

## Import with the CLI

\`\`\`bash
npm i -g vercel
cd my-project
vercel link
vercel deploy
\`\`\`

\`vercel link\` associates the current directory with a Vercel project, creating one if it does not exist yet.

## Next steps

- [Add a custom domain](/docs/domains/add-a-domain)
- [Configure environment variables](/docs/environment-variables)
- [Set up preview deployments](/docs/deployments/preview-deployments)`,

  "deployments/environments": `# Environments

Every Vercel project has a set of environments. Each one has its own environment variables, domains, and deployment protection settings.

## Built-in environments

### Production

The production environment serves your custom domains. A deployment is promoted to production when it is created from your production branch, or when you promote it manually.

### Preview (pre-production)

Every push to a non-production branch creates a preview deployment with its own URL. Preview URLs are stable per branch:

\`\`\`
https://my-project-git-my-branch-my-team.vercel.app
\`\`\`

Preview deployments are the primary review surface. Share the URL, leave [comments](/docs/comments) directly on the page, and merge with confidence.

### Development

The development environment is what runs on your machine with \`vercel dev\`. Pull its variables locally:

\`\`\`bash
vercel env pull .env.local
\`\`\`

## Custom environments

Pro and Enterprise teams can create additional named environments — \`staging\`, \`qa\`, \`load-test\` — each with its own variables and an optional branch tracking rule.

## Environment variable targeting

Each variable is scoped to one or more environments:

\`\`\`bash
vercel env add DATABASE_URL production
vercel env add DATABASE_URL preview
\`\`\`

> Variables prefixed with \`NEXT_PUBLIC_\` are inlined into the client bundle at build time. Never put secrets behind that prefix.

## System environment variables

Vercel exposes metadata about the current deployment automatically:

| Variable | Example |
| --- | --- |
| \`VERCEL_ENV\` | \`production\`, \`preview\`, or \`development\` |
| \`VERCEL_URL\` | The deployment's unique URL |
| \`VERCEL_GIT_COMMIT_SHA\` | The commit that produced the deployment |
| \`VERCEL_REGION\` | The region executing the function |`,

  "fluid-compute": `# Fluid compute

Fluid compute is Vercel's execution model for functions. It keeps the operational simplicity of serverless while removing its two biggest costs: cold starts and idle billing.

## How it works

A traditional serverless platform gives each concurrent request its own isolated instance. That model wastes capacity whenever a function spends time waiting — on a database, an upstream API, or a language model.

Fluid compute instead lets a single instance serve **multiple concurrent invocations**, reusing warm capacity. While one invocation awaits I/O, the instance handles another.

## Active CPU pricing

You are billed for CPU time actually consumed, not wall-clock duration. For an AI application that spends 12 seconds waiting on a model and 200ms doing work, you pay for the 200ms.

\`\`\`ts
export async function POST(request: Request) {
  const { prompt } = await request.json();

  // The instance is free to serve other requests during this await.
  const result = await streamText({
    model: "anthropic/claude-opus-5",
    prompt,
  });

  return result.toDataStreamResponse();
}
\`\`\`

## Enabling Fluid compute

Fluid compute is enabled by default for new projects. For existing projects, open **Project Settings → Functions** and toggle it on. No code changes are required.

## Configuration

\`\`\`json
{
  "functions": {
    "app/api/**/*": {
      "maxDuration": 300,
      "memory": 2048
    }
  }
}
\`\`\`

## Cold start prevention

On Pro and Enterprise, Vercel keeps a bytecode-cached instance warm so the first request after a quiet period does not pay initialization cost.

> Fluid compute is most effective for I/O-bound workloads. CPU-bound work still scales horizontally, exactly as before.`,

  "ai-gateway": `# AI Gateway

AI Gateway gives you a single, provider-agnostic endpoint for hundreds of models, with failover, budgets, caching, and per-request observability built in.

## Quickstart

\`\`\`ts
import { streamText } from "ai";

const result = streamText({
  model: "anthropic/claude-opus-5",
  prompt: "Explain Fluid compute in two sentences.",
});

for await (const chunk of result.textStream) {
  process.stdout.write(chunk);
}
\`\`\`

Authentication uses your \`AI_GATEWAY_API_KEY\`, which is injected automatically for deployments on Vercel.

## Model routing and failover

Provide an ordered list and the gateway falls through on error or timeout:

\`\`\`ts
const result = await generateText({
  model: "anthropic/claude-opus-5",
  providerOptions: {
    gateway: {
      fallbacks: ["openai/gpt-5", "google/gemini-3-pro"],
    },
  },
  prompt,
});
\`\`\`

## Spend budgets

Set budgets at the team or project level. When a budget is exceeded, requests are rejected with a \`402\` rather than silently running up a bill. Budgets inherit from team to project unless overridden.

| Scope | Alert thresholds | Enforcement |
| --- | --- | --- |
| Team | 50%, 75%, 90% | Hard stop at 100% |
| Project | Configurable | Inherits team unless set |

## Observability

Every request is logged with its cost, token counts, latency, cache status, and the fallback path taken. Filters are shareable via URL, so you can hand a teammate the exact slice you are looking at.

## Supported providers

Anthropic, OpenAI, Google, Meta, Mistral, DeepSeek, xAI, Cohere, Amazon Bedrock, Groq, Perplexity, and more — all behind the same request shape.`,

  eve: `# eve

eve is a filesystem-first framework for building durable backend AI agents. Agents written with eve survive process restarts, resume long-running tool calls, and keep memory across conversations.

## Why filesystem-first

An eve agent is a directory. Tools, triggers, and memory are files, so the whole agent is reviewable in a pull request and diffable over time.

\`\`\`
my-agent/
  agent.ts
  tools/
    search.ts
    create-issue.ts
  triggers/
    slack.ts
    schedule.ts
  memory/
    long-term.ts
\`\`\`

## Defining an agent

\`\`\`ts
import { defineAgent } from "eve";

export default defineAgent({
  name: "support-agent",
  model: "anthropic/claude-opus-5",
  instructions: "You triage inbound support requests and open Linear issues.",
  tools: ["./tools/search", "./tools/create-issue"],
  memory: { store: "postgres", ttl: "90d" },
});
\`\`\`

## Durability

Every tool call is checkpointed. If the underlying instance is recycled mid-run, execution resumes from the last completed step rather than starting over.

\`\`\`ts
import { defineTool } from "eve";

export default defineTool({
  name: "create-issue",
  description: "Create a Linear issue for a customer report.",
  input: z.object({ title: z.string(), body: z.string() }),
  async run({ title, body }, ctx) {
    // Retries are automatic and idempotent via ctx.runId.
    return ctx.fetch("https://api.linear.app/graphql", { ... });
  },
});
\`\`\`

## Triggers

Agents react to Slack messages, HTTP webhooks, schedules, or iMessage. A trigger is a file that exports a handler.

## Deploying

\`\`\`bash
npx eve deploy
\`\`\`

> eve reached general availability with durable memory, Slack and Linear adapters, and workflow observability in the Vercel dashboard.`,

  sandbox: `# Sandbox

Sandbox runs untrusted code — including code written by a model — inside ephemeral microVMs with hard isolation from your application and from other tenants.

## Creating a sandbox

\`\`\`ts
import { Sandbox } from "@vercel/sandbox";

const sandbox = await Sandbox.create({
  runtime: "node22",
  timeout: 120_000,
});

const result = await sandbox.runCommand({
  cmd: "node",
  args: ["-e", "console.log(2 + 2)"],
});

console.log(result.stdout); // "4"
await sandbox.stop();
\`\`\`

## What is isolated

- A dedicated kernel per sandbox, not a shared container runtime
- No access to your project's environment variables unless explicitly passed
- Outbound network access is deny-by-default and configurable per sandbox

## Writing files

\`\`\`ts
await sandbox.writeFiles([
  { path: "index.js", content: Buffer.from("console.log('hi')") },
]);
\`\`\`

## Limits

| Plan | Max duration | Concurrent sandboxes |
| --- | --- | --- |
| Hobby | 5 minutes | 1 |
| Pro | 45 minutes | 20 |
| Enterprise | 5 hours | Custom |

> Sandboxes are billed on active CPU, the same model as [Fluid compute](/docs/fluid-compute).`,

  cli: `# Vercel CLI

The Vercel CLI deploys projects, manages environment variables, streams logs, and administers domains from your terminal.

## Installation

\`\`\`bash
npm i -g vercel
\`\`\`

## Authentication

\`\`\`bash
vercel login
\`\`\`

## Common commands

| Command | Description |
| --- | --- |
| \`vercel\` | Deploy the current directory to a preview URL |
| \`vercel --prod\` | Deploy directly to production |
| \`vercel dev\` | Run the project locally with Vercel's runtime |
| \`vercel link\` | Link the directory to a Vercel project |
| \`vercel env pull\` | Write environment variables to a local file |
| \`vercel logs <url>\` | Stream runtime logs for a deployment |
| \`vercel domains ls\` | List domains on the current scope |
| \`vercel rollback\` | Roll production back to a previous deployment |
| \`vercel promote <url>\` | Promote an existing deployment to production |

## Global options

\`\`\`bash
vercel --scope my-team      # Run against a specific team
vercel --token $VERCEL_TOKEN # Non-interactive authentication for CI
vercel --yes                # Skip all confirmation prompts
\`\`\`

## Deploying from CI

\`\`\`bash
vercel pull --yes --environment=production --token=$VERCEL_TOKEN
vercel build --prod --token=$VERCEL_TOKEN
vercel deploy --prebuilt --prod --token=$VERCEL_TOKEN
\`\`\`

Splitting \`build\` from \`deploy\` lets you run your own checks against the built output before it is promoted.`,

  "rolling-releases": `# Rolling releases

Rolling releases let you move production traffic to a new deployment gradually, watching your metrics at each stage instead of switching everyone at once.

## How it works

1. A new production deployment is created but does not immediately receive all traffic.
2. Vercel routes a configured percentage of requests to it.
3. You advance through stages, or roll back instantly if metrics degrade.

## Configuration

\`\`\`json
{
  "rollingRelease": {
    "stages": [
      { "percent": 5, "duration": 10 },
      { "percent": 25, "duration": 30 },
      { "percent": 100 }
    ]
  }
}
\`\`\`

\`duration\` is in minutes. Omit it on a stage to require manual approval before advancing.

## Sticky sessions

A visitor who lands on the new deployment stays on it for the duration of their session, so they never see assets from two different builds.

> Pair rolling releases with [Skew Protection](/docs/deployments/production) so in-flight clients keep talking to the version of your API they were loaded against.

## Aborting

Aborting a rolling release returns 100% of traffic to the previous deployment immediately. No rebuild is required — the old deployment was never torn down.`,

  "instant-rollback": `# Instant rollback

Every Vercel deployment is immutable and stays available after it stops serving production. Rolling back is a routing change, not a rebuild.

## Rolling back from the dashboard

1. Open your project and select the **Deployments** tab.
2. Find the deployment you want to restore.
3. Open the actions menu and select **Instant Rollback**.

Production traffic moves to that deployment within seconds.

## Rolling back from the CLI

\`\`\`bash
vercel rollback
vercel rollback <deployment-url>
\`\`\`

Running \`vercel rollback\` without an argument restores the deployment that was in production immediately before the current one.

## What rolls back

- The application code and static assets
- Serverless and edge function bundles
- The build-time values of environment variables

## What does not roll back

- Your database and any other external state
- Environment variables changed after the target deployment was built
- Edge Config values, which are updated independently of deployments

> Because build-time variables are baked into the deployment, a rollback restores the values that were present when that deployment was built.`,

  "vercel-firewall/vercel-waf": `# Vercel Web Application Firewall

The Vercel WAF inspects requests at the edge, before they reach your functions, and applies rules you configure per project.

## Custom rules

A rule is a condition plus an action.

| Field | Values |
| --- | --- |
| Condition | Path, host, IP, ASN, user agent, header, cookie, query, JA4 fingerprint, geolocation |
| Action | Allow, Deny, Challenge, Rate limit, Log |

\`\`\`json
{
  "name": "block-scrapers",
  "condition": [
    { "type": "user_agent", "op": "contains", "value": "scrapy" }
  ],
  "action": { "type": "deny" }
}
\`\`\`

## Rate limiting

\`\`\`json
{
  "name": "limit-checkout",
  "condition": [{ "type": "path", "op": "starts_with", "value": "/api/checkout" }],
  "action": {
    "type": "rate_limit",
    "requests": 20,
    "window": "60s",
    "keys": ["ip"]
  }
}
\`\`\`

## Attack Challenge Mode

A single toggle that puts every visitor through a lightweight proof-of-work challenge. Use it while an incident is in progress; real browsers pass transparently.

## Managed rulesets

Enterprise teams get Vercel-maintained rulesets covering the OWASP Top 10, credential stuffing patterns, and known-bad IP reputation lists, updated continuously.

## Persistent actions

Rules are evaluated at the edge and take effect within seconds of being saved — no redeployment needed.`,

  "getting-started/projects-deployments": `# Projects and deployments

## Projects

A project is the unit of configuration on Vercel. It holds:

- A link to one Git repository (and optionally a subdirectory)
- Build settings and framework preset
- Environment variables, scoped per environment
- Domains
- Security and observability settings

A repository can back multiple projects — useful in a monorepo where each app has its own root directory.

## Deployments

A deployment is an immutable snapshot of your project at a point in time. Deployments are created by:

- Pushing to a connected Git branch
- Running \`vercel deploy\`
- Calling the [REST API](/docs/rest-api)
- Redeploying an existing deployment from the dashboard

Every deployment gets a unique, permanent URL. Deployments are never mutated — promoting, rolling back, and aliasing all work by changing which deployment a domain points at.

## Deployment lifecycle

| State | Meaning |
| --- | --- |
| \`QUEUED\` | Waiting for a build slot |
| \`BUILDING\` | Build command is running |
| \`UPLOADING\` | Build output is being distributed |
| \`READY\` | Serving traffic |
| \`ERROR\` | Build failed; logs are retained |
| \`CANCELED\` | Superseded or canceled manually |

## Domains and aliases

Production domains point at whichever deployment is currently promoted. Preview deployments get a branch alias that always resolves to the newest deployment for that branch.`,

  domains: `# Working with domains

Add a domain you already own, or buy one directly from Vercel. Either way, TLS certificates are issued and renewed automatically.

## Adding a domain

1. Open **Project Settings → Domains**.
2. Enter the domain and select **Add**.
3. Follow the DNS instructions shown for your registrar.

## DNS configuration

| Record | Name | Value |
| --- | --- | --- |
| A | \`@\` | \`76.76.21.21\` |
| CNAME | \`www\` | \`cname.vercel-dns.com\` |

If you move your nameservers to Vercel instead, records are managed for you:

\`\`\`
ns1.vercel-dns.com
ns2.vercel-dns.com
\`\`\`

## Apex and www

Adding \`example.com\` offers to add \`www.example.com\` as a redirect, which is the configuration most sites want. You can flip which one is canonical at any time.

## Branch domains

Assign a domain to a specific Git branch so \`staging.example.com\` always serves the newest deployment from your \`staging\` branch.

## SSL

Certificates are issued through Let's Encrypt and renewed automatically. Enterprise teams can upload custom certificates instead.

> Domain verification can take a few minutes to propagate. The dashboard re-checks automatically and shows the exact records that are still missing.`,

  analytics: `# Web Analytics

Privacy-friendly analytics with no cookies and no cross-site tracking. Data is collected at the edge and attributed to the deployment that served the request.

## Enabling

Open **Project → Analytics** and select **Enable**. Then add the script to your app:

\`\`\`tsx
import { Analytics } from "@vercel/analytics/react";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
\`\`\`

## What is collected

- Page views and unique visitors, using a rotating daily hash
- Referrer, country, device type, browser, and operating system
- Custom events you send explicitly

No cookies are set, and no identifier persists across days.

## Custom events

\`\`\`ts
import { track } from "@vercel/analytics";

track("signup_completed", { plan: "pro" });
\`\`\`

## Filters

Every dimension is filterable, and filters compose. Filter to a country and a referrer to see exactly which campaign drove which segment.

## Retention

| Plan | Retention |
| --- | --- |
| Hobby | 1 month |
| Pro | 12 months |
| Enterprise | 24 months |`,

  "runtime-logs": `# Runtime logs

Runtime logs show requests as they are served, including function invocations, middleware execution, and static asset delivery.

## Viewing logs

Open a project and select the **Logs** tab. Logs stream live by default; pause to inspect a slice without it moving underneath you.

## Filtering

Filter by any combination of:

- Environment — production, preview, or a custom environment
- Level — error, warning, info
- Status code, HTTP method, and path
- Region and function type
- Full-text search over the message body

Filters are encoded in the URL, so a link reproduces exactly what you are looking at.

## Log format

\`\`\`
2026-08-02T14:22:08.412Z  GET  /api/checkout  200  84ms  iad1
Request completed  requestId=9f2Ke4mQpLx1
\`\`\`

## Structured logging

Anything you write to \`stdout\` or \`stderr\` in a function appears here. JSON objects are parsed and rendered as expandable structures.

\`\`\`ts
console.log(JSON.stringify({ event: "checkout", cartId, total }));
\`\`\`

## Retention

| Plan | Retention |
| --- | --- |
| Hobby | 1 hour |
| Pro | 1 day |
| Enterprise | 30 days |

For longer retention, configure a [log drain](/docs/log-drains) to your own provider.`,

  "environment-variables": `# Environment variables

Environment variables let you configure a project without changing its code.

## Adding variables

Open **Project Settings → Environment Variables**, or use the CLI:

\`\`\`bash
vercel env add DATABASE_URL production
vercel env ls
vercel env rm DATABASE_URL production
\`\`\`

## Types

| Type | Behavior |
| --- | --- |
| Plain | Readable in the dashboard after saving |
| Sensitive | Write-only; cannot be read back through the UI or API |
| Secret | Encrypted at rest, decrypted only at build and runtime |

## Environments

Each variable targets one or more of \`production\`, \`preview\`, and \`development\`. A variable can hold different values per environment.

## Client-side exposure

Framework-specific prefixes inline a value into the browser bundle at build time:

- Next.js — \`NEXT_PUBLIC_\`
- Nuxt — \`NUXT_PUBLIC_\`
- Astro / Vite — \`PUBLIC_\` and \`VITE_\`

> A value inlined into the client bundle is public forever, including in deployments already built. Never use these prefixes for credentials.

## Local development

\`\`\`bash
vercel env pull .env.local
\`\`\`

This writes the development-environment values to a local file, which your framework loads automatically.

## System variables

Enable **Automatically expose System Environment Variables** to get \`VERCEL_ENV\`, \`VERCEL_URL\`, \`VERCEL_REGION\`, and the \`VERCEL_GIT_*\` family in every build and runtime.`,
};

/* ------------------------------------------------- Generated page content */

const RELATED: Record<string, string[]> = {};

/**
 * Pages without hand-written content still render a real, useful page:
 * a summary, the key concepts for that area, and links to its siblings.
 */
function generateContent(item: DocNavItem, section: DocNavSection): string {
  const siblings = section.items
    .filter((s) => s.slug !== item.slug)
    .slice(0, 6)
    .map((s) => `- [${s.title}](/docs/${s.slug})`)
    .join("\n");

  return `# ${item.title}

${describe(item, section)}

## Overview

${item.title} is part of Vercel's **${section.title}** surface. Everything here works the same way across every framework Vercel supports, and is configured per project from the dashboard, \`vercel.json\`, or the [REST API](/docs/rest-api).

${codeFor(item, section)}

## Configuration

Settings for ${item.title} live in **Project Settings**, and every change takes effect without a rebuild unless it affects build output.

| Scope | Where to configure |
| --- | --- |
| Per project | Project Settings in the dashboard |
| Per deployment | \`vercel.json\` committed to the repository |
| Programmatically | [REST API](/docs/rest-api) and [Vercel CLI](/docs/cli) |

## Related

${siblings}`;
}

function describe(item: DocNavItem, section: DocNavSection): string {
  const map: Record<string, string> = {
    Frameworks: `Vercel detects ${item.title} automatically on import and applies the correct build command, output directory, and runtime adapters. Zero configuration is required for a standard project.`,
    Builds: `Builds turn your repository into an immutable deployment. This page covers how ${item.title.toLowerCase()} works and the controls available to you.`,
    Deployments: `Deployments are immutable snapshots of your project. This page covers ${item.title.toLowerCase()} and how it fits into the deployment lifecycle.`,
    Domains: `Domains route traffic to your deployments. This page covers ${item.title.toLowerCase()}, including DNS requirements and certificate handling.`,
    Functions: `Functions run your server-side code on Vercel's infrastructure, scaling automatically with traffic. This page covers ${item.title.toLowerCase()}.`,
    CDN: `The Vercel CDN serves your application from locations close to your users. This page covers ${item.title.toLowerCase()}.`,
    "Agent Stack": `The Agent Stack is Vercel's set of primitives for building and running AI agents in production. This page covers ${item.title}.`,
    Storage: `Vercel's storage products are provisioned from the dashboard and connected to your projects with generated environment variables. This page covers ${item.title}.`,
    Observability: `Observability tools show you what your application is actually doing in production. This page covers ${item.title}.`,
    Security: `Vercel's security layer runs at the edge, in front of your application. This page covers ${item.title}.`,
    Collaboration: `Collaboration features make preview deployments a review surface for your whole team, not just engineers. This page covers ${item.title}.`,
    Reference: `Reference documentation for ${item.title}, including every available option and its default.`,
    "Getting Started": `This guide walks through ${item.title.toLowerCase()} step by step.`,
  };
  return map[section.title] ?? `Documentation for ${item.title}.`;
}

function codeFor(item: DocNavItem, section: DocNavSection): string {
  if (section.title === "Frameworks") {
    return `## Getting started

\`\`\`bash
vercel link
vercel deploy
\`\`\`

Vercel reads your framework's configuration file and infers build settings. Override any of them in **Project Settings → Build & Development Settings**.`;
  }
  if (section.title === "Reference" || section.title === "Functions") {
    return `## Example

\`\`\`json
{
  "functions": {
    "app/api/**/*": { "maxDuration": 60 }
  }
}
\`\`\``;
  }
  if (section.title === "Agent Stack" || section.title === "Storage") {
    return `## Example

\`\`\`ts
import { createClient } from "@vercel/sdk";

const client = createClient({ token: process.env.VERCEL_TOKEN });
\`\`\``;
  }
  return "";
}

/* -------------------------------------------------------------- Lookups */

export interface DocPage {
  slug: string;
  title: string;
  section: string;
  content: string;
  prev?: DocNavItem;
  next?: DocNavItem;
}

const FLAT: { item: DocNavItem; section: DocNavSection }[] = DOCS_NAV.flatMap((section) =>
  section.items.map((item) => ({ item, section }))
);

export function getDocPage(slug: string): DocPage | null {
  const index = FLAT.findIndex((f) => f.item.slug === slug);
  if (index === -1) return null;
  const { item, section } = FLAT[index];

  return {
    slug,
    title: item.title,
    section: section.title,
    content: DOC_CONTENT[slug] ?? generateContent(item, section),
    prev: index > 0 ? FLAT[index - 1].item : undefined,
    next: index < FLAT.length - 1 ? FLAT[index + 1].item : undefined,
  };
}

export function allDocSlugs(): string[] {
  return FLAT.map((f) => f.item.slug);
}

export interface DocSearchResult {
  title: string;
  slug: string;
  section: string;
  excerpt: string;
}

export function searchDocs(query: string): DocSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return FLAT.filter(({ item, section }) => {
    const content = DOC_CONTENT[item.slug] ?? "";
    return (
      item.title.toLowerCase().includes(q) ||
      section.title.toLowerCase().includes(q) ||
      content.toLowerCase().includes(q)
    );
  })
    .slice(0, 12)
    .map(({ item, section }) => {
      const content = DOC_CONTENT[item.slug] ?? "";
      const at = content.toLowerCase().indexOf(q);
      const excerpt =
        at >= 0
          ? content
              .slice(Math.max(0, at - 60), at + 100)
              .replace(/[#`*>]/g, "")
              .trim()
          : `${section.title} · ${item.title}`;
      return { title: item.title, slug: item.slug, section: section.title, excerpt };
    });
}

void RELATED;
