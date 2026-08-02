export interface ChangelogEntry {
  slug: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  body: string;
  authors: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    slug: "ai-gateway-spend-budgets",
    title: "AI Gateway now supports team and project spend budgets",
    date: "2026-07-31",
    category: "AI Gateway",
    summary: "Cap spending with email alerts and automatic budget inheritance.",
    authors: ["Jordan Reyes", "Priya Nair"],
    body: `You can now set a spend budget for AI Gateway at both the team and the project level.

When a budget is configured, the gateway tracks spend in real time and sends email alerts at 50%, 75%, and 90% of the limit. At 100%, further requests are rejected with a \`402 Payment Required\` rather than silently continuing to bill.

Project budgets inherit from the team budget unless explicitly overridden, so you can set one number for the organization and only carve out exceptions where they matter.

\`\`\`ts
const result = await generateText({
  model: "anthropic/claude-opus-5",
  prompt,
});
\`\`\`

Budgets are configured under **Team Settings → AI Gateway → Budgets**.`,
  },
  {
    slug: "deepseek-v4-flash-weights",
    title: "DeepSeek V4 Flash now runs updated weights on AI Gateway",
    date: "2026-07-31",
    category: "AI Gateway",
    summary: "Enhanced agentic capabilities via updated model weights.",
    authors: ["Sam Okafor"],
    body: `DeepSeek V4 Flash on AI Gateway has been updated to the latest published weights, with meaningful gains on tool-calling and multi-step agentic benchmarks.

No changes are required on your side — requests to \`deepseek/v4-flash\` route to the new weights automatically. Pin the previous revision with \`deepseek/v4-flash-2026-05\` if you need to stage the rollout.`,
  },
  {
    slug: "chat-sdk-teams-reactions",
    title: "Chat SDK now supports reactions and ephemeral messages on Teams",
    date: "2026-07-31",
    category: "Chat SDK",
    summary: "Microsoft Teams adapter gains message reactions and native ephemeral support.",
    authors: ["Maya Lindqvist"],
    body: `The Microsoft Teams adapter in the Chat SDK now supports two capabilities that previously required falling back to raw Graph API calls:

- **Reactions** — add and remove emoji reactions on any message your agent can see.
- **Ephemeral messages** — send a message visible only to a single user in a channel, which is the right shape for confirmations and error states.

\`\`\`ts
await chat.react({ messageId, emoji: "eyes" });
await chat.sendEphemeral({ userId, text: "Only you can see this." });
\`\`\``,
  },
  {
    slug: "ai-gateway-logs-page",
    title: "AI Gateway logs now have a dedicated page",
    date: "2026-07-31",
    category: "Observability",
    summary: "Inspect request costs, token counts, duration, and fallback paths with shareable filters.",
    authors: ["Alex Chen"],
    body: `AI Gateway requests previously appeared inline in runtime logs. They now have a dedicated page with columns built for model traffic: cost, input and output token counts, time to first token, total duration, cache status, and the fallback path a request took.

Every filter is encoded in the URL, so you can hand a teammate a link to exactly the slice you are looking at.`,
  },
  {
    slug: "vercel-mcp-2026-07-28-spec",
    title: "Vercel MCP now supports the 2026-07-28 MCP specification",
    date: "2026-07-31",
    category: "MCP",
    summary: "Stateless protocol core with hardened authorization; existing clients unaffected.",
    authors: ["Diego Ferreira"],
    body: `Vercel MCP now implements the 2026-07-28 revision of the Model Context Protocol specification.

The headline change is a stateless protocol core: servers no longer need to hold per-session state between calls, which makes horizontal scaling trivial. Authorization has also been tightened, with scoped tokens now required for any tool that mutates state.

Existing clients continue to work — the server negotiates the highest version both sides support.`,
  },
  {
    slug: "observability-workflow-search",
    title: "Expanded search for workflow runs in Vercel Observability",
    date: "2026-07-31",
    category: "Observability",
    summary: "Filter runs by workflow, environment, deployment ID, region, or custom attributes.",
    authors: ["Priya Nair"],
    body: `Workflow runs can now be filtered by workflow name, environment, deployment ID, execution region, and any custom attribute you attach at runtime.

\`\`\`ts
import { setAttribute } from "@vercel/workflows";

setAttribute("customerId", customer.id);
setAttribute("tier", customer.plan);
\`\`\`

Attributes set this way become first-class filter dimensions within a minute of the run completing.`,
  },
  {
    slug: "laguna-s-capacity",
    title: "10x more capacity for Laguna S 2.1 on AI Gateway",
    date: "2026-07-31",
    category: "AI Gateway",
    summary: "Higher usage limits enable increased agentic coding and long-running tasks.",
    authors: ["Jordan Reyes"],
    body: `We have increased provisioned capacity for Laguna S 2.1 on AI Gateway by roughly an order of magnitude.

In practice this means far fewer \`429\` responses during peak hours and materially higher sustained throughput for agentic coding workloads that fan out across many parallel requests.`,
  },
  {
    slug: "vercel-passport-ga",
    title: "Vercel Passport is now generally available",
    date: "2026-07-31",
    category: "Security",
    summary: "Protect deployments using Okta, Microsoft Entra ID, or OIDC providers.",
    authors: ["Sam Okafor", "Alex Chen"],
    body: `Vercel Passport is generally available on Pro and Enterprise plans.

Passport puts your identity provider in front of any deployment — production, preview, or a custom environment — without a line of application code. Supported providers include Okta, Microsoft Entra ID, Google Workspace, and any OIDC-compliant provider.

Configure it under **Project Settings → Deployment Protection → Passport**. Access decisions are evaluated at the edge, so an unauthorized request never reaches your functions.`,
  },
  {
    slug: "containers-beta",
    title: "Containers are now in public beta",
    date: "2026-07-24",
    category: "Compute",
    summary: "Run long-lived processes and custom runtimes alongside your functions.",
    authors: ["Maya Lindqvist"],
    body: `Containers let you run workloads that do not fit the function model: background workers, long-lived WebSocket servers, and custom runtimes.

\`\`\`json
{
  "containers": {
    "worker": {
      "image": "./Dockerfile",
      "cpu": 1,
      "memory": 2048,
      "minInstances": 1
    }
  }
}
\`\`\`

Containers share your project's environment variables, domains, and observability surfaces.`,
  },
  {
    slug: "rolling-releases-ga",
    title: "Rolling releases are generally available",
    date: "2026-07-17",
    category: "Deployments",
    summary: "Shift production traffic gradually and abort instantly if metrics regress.",
    authors: ["Diego Ferreira"],
    body: `Rolling releases move production traffic to a new deployment in stages rather than all at once.

Define stages in \`vercel.json\`, watch your metrics between them, and abort at any point to return all traffic to the previous deployment immediately. Because the old deployment was never torn down, aborting takes effect in seconds and requires no rebuild.`,
  },
  {
    slug: "skew-protection-7-days",
    title: "Skew Protection extended to 7 days on Enterprise",
    date: "2026-07-10",
    category: "Deployments",
    summary: "Long-lived sessions keep talking to the deployment they were loaded against.",
    authors: ["Priya Nair"],
    body: `Skew Protection guarantees that a client keeps communicating with the exact deployment version it was served, avoiding the class of bug where a stale client calls a changed API.

The retention window is now 7 days on Enterprise, up from 24 hours, which covers desktop applications and dashboards that stay open across a working week.`,
  },
  {
    slug: "botid-invisible-captcha",
    title: "BotID: invisible bot protection without challenges",
    date: "2026-07-03",
    category: "Security",
    summary: "Stop sophisticated bots without showing a CAPTCHA to real users.",
    authors: ["Alex Chen"],
    body: `BotID classifies traffic using signals collected at the edge — TLS fingerprints, header ordering, timing characteristics — and never shows an interstitial to a legitimate visitor.

\`\`\`ts
import { checkBotId } from "botid/server";

export async function POST(request: Request) {
  const { isBot } = await checkBotId();
  if (isBot) return new Response("Forbidden", { status: 403 });
  // ...
}
\`\`\``,
  },
  {
    slug: "edge-config-write-api",
    title: "Edge Config gains a batch write API",
    date: "2026-06-26",
    category: "Storage",
    summary: "Update many keys atomically in a single request.",
    authors: ["Jordan Reyes"],
    body: `Edge Config now accepts batched writes, applying every operation in a request atomically. Either all keys update or none do, which makes coordinated flag flips safe.`,
  },
  {
    slug: "speed-insights-inp",
    title: "Speed Insights now reports INP by route",
    date: "2026-06-19",
    category: "Observability",
    summary: "See which routes are responsible for interaction latency.",
    authors: ["Maya Lindqvist"],
    body: `Interaction to Next Paint is now broken down per route in Speed Insights, alongside LCP and CLS. The route table sorts by the metric you select, so the worst offender is always the first row.`,
  },
  {
    slug: "python-3-13-runtime",
    title: "Python 3.13 runtime is now available",
    date: "2026-06-12",
    category: "Functions",
    summary: "Faster startup and free-threaded builds for CPU-bound workloads.",
    authors: ["Sam Okafor"],
    body: `Set the runtime in \`vercel.json\`:

\`\`\`json
{
  "functions": {
    "api/**/*.py": { "runtime": "python3.13" }
  }
}
\`\`\``,
  },
];

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  readingTime: string;
  authors: string[];
  body: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "the-agentic-infrastructure-thesis",
    title: "The agentic infrastructure thesis",
    date: "2026-07-28",
    category: "Engineering",
    excerpt:
      "Agents do not need a new cloud. They need the existing one to be callable, sandboxed, and durable.",
    readingTime: "8 min read",
    authors: ["Jordan Reyes"],
    body: `A year ago, most teams shipping AI features were building chat interfaces on top of a single model call. Today they are building systems that plan, call tools, fail, retry, and run for minutes at a time. The infrastructure requirements of those two things are not the same.

## What changed

The defining property of an agentic workload is that it spends most of its wall-clock time waiting. A run that takes four minutes might consume six seconds of CPU. Under classic serverless billing, you pay for the four minutes. Under [Fluid compute](/docs/fluid-compute), you pay for the six seconds, and the instance serves other requests while yours waits.

## Three primitives

We think agentic infrastructure reduces to three things:

1. **Callability.** An agent should reach the platform the same way you do — an API, a CLI, an MCP server. If a human can deploy it, an agent should be able to deploy it.
2. **Isolation.** Model-generated code is untrusted code. It needs a kernel boundary, not a \`try\`/\`catch\`.
3. **Durability.** A four-minute run cannot lose its progress because an instance was recycled at minute three.

## What this looks like in practice

\`\`\`ts
import { Sandbox } from "@vercel/sandbox";

const sandbox = await Sandbox.create({ runtime: "node22" });
await sandbox.writeFiles([{ path: "main.js", content: generated }]);
const { stdout, exitCode } = await sandbox.runCommand({ cmd: "node", args: ["main.js"] });
\`\`\`

The agent wrote the code. The platform decided where it was allowed to run.

## Where this goes

The interesting question is not whether agents will deploy software. They already do. The question is what guardrails that requires, and our answer is that the guardrails belong in the platform, not in the prompt.`,
  },
  {
    slug: "how-we-cut-cold-starts",
    title: "How we cut cold starts to near zero",
    date: "2026-07-14",
    category: "Engineering",
    excerpt:
      "Bytecode caching, instance reuse, and a scheduler that stopped throwing away warm capacity.",
    readingTime: "11 min read",
    authors: ["Priya Nair", "Diego Ferreira"],
    body: `Cold starts were never really about container boot time. By 2023 we had that down to tens of milliseconds. The cost that remained was everything that happened *after* the container was ready: module resolution, bytecode compilation, and connection setup.

## Measuring the right thing

We started by instrumenting the gap between "process started" and "first byte of user code executed."

| Phase | p50 | p99 |
| --- | --- | --- |
| Sandbox boot | 8ms | 22ms |
| Module resolution | 41ms | 190ms |
| Bytecode compilation | 63ms | 310ms |
| User initialization | 30ms | 480ms |

Module resolution and compilation together accounted for most of it, and both are deterministic for a given deployment.

## Caching bytecode per deployment

Because deployments are immutable, the compiled form of a deployment's code is also immutable. We now compile once at build time and ship the bytecode cache as part of the deployment artifact.

## Reusing instances

The larger win came from [Fluid compute](/docs/fluid-compute): letting a warm instance accept a second concurrent invocation instead of provisioning a new one. For I/O-heavy workloads, the effective cold start rate fell by more than an order of magnitude.

## What is left

The remaining tail is user initialization — the code you run at module scope. Moving connection setup into a lazily-initialized singleton is still the single highest-leverage change most applications can make.`,
  },
  {
    slug: "designing-geist",
    title: "Designing Geist",
    date: "2026-06-30",
    category: "Design",
    excerpt: "Why our typeface has aggressive negative tracking, and what that does to a UI.",
    readingTime: "6 min read",
    authors: ["Maya Lindqvist"],
    body: `Geist began as a constraint: we wanted headlines that felt engineered rather than typeset.

## Negative tracking as a signal

At display sizes, Geist Sans runs at roughly \`-0.05em\`. That is aggressive. It compresses a headline into something closer to a mark than a sentence, and it makes the difference between display and body type unmistakable without changing weight.

## The mono companion

Geist Mono exists because a large fraction of our interface is machine output — build logs, request IDs, commit hashes. Treating that text as a first-class typographic category, rather than as "code font, whatever ships," made those surfaces significantly easier to scan.

## Color

The Geist scale is deliberately narrow in the middle. Most interface surfaces use \`gray-100\` through \`gray-400\`, with \`gray-1000\` for primary text. Constraining the middle of the scale prevents the slow drift toward twelve slightly different border colors that every design system eventually suffers.`,
  },
  {
    slug: "shipping-rolling-releases",
    title: "Shipping rolling releases",
    date: "2026-06-16",
    category: "Product",
    excerpt: "What we learned building gradual rollouts on top of an immutable deployment model.",
    readingTime: "7 min read",
    authors: ["Sam Okafor"],
    body: `Immutable deployments made rolling releases much simpler than they would have been otherwise. The old deployment is still there, still serving, still healthy. A rollout is a routing weight, and a rollback is setting that weight back to zero.

## Sticky sessions matter more than percentages

The first version routed each request independently. It worked, and it was wrong: a visitor could load HTML from the new deployment and a JavaScript chunk from the old one.

The fix was to bind a visitor to a deployment for the duration of their session with a signed cookie, then honour that binding on every subsequent request including asset requests.

## Automatic aborts

Stages can advance on a timer, but the more useful mode has been advancing on a metric. If error rate on the new deployment exceeds the baseline by a configurable margin, the rollout aborts on its own.`,
  },
  {
    slug: "waf-at-the-edge",
    title: "Running a WAF at the edge without slowing anyone down",
    date: "2026-05-29",
    category: "Security",
    excerpt: "Rule evaluation in under a millisecond, on every request, in 119 regions.",
    readingTime: "9 min read",
    authors: ["Alex Chen"],
    body: `A firewall that adds 20ms to every request is a firewall people turn off. Our budget was one millisecond at p99.

## Compiling rules

Rules are authored as structured conditions, then compiled into a decision tree at save time and distributed to every edge region. Evaluation walks the tree; there is no regex engine in the hot path unless a rule explicitly requires one.

## Propagation

A saved rule reaches every region in under five seconds. During an incident, that number is the one that matters.

## Attack Challenge Mode

The escape hatch is a single toggle that puts every visitor through a lightweight proof-of-work challenge. Real browsers solve it transparently; the economics stop being favourable for an attacker running headless clients at volume.`,
  },
  {
    slug: "a-year-of-fluid-compute",
    title: "A year of Fluid compute",
    date: "2026-05-12",
    category: "Engineering",
    excerpt: "What changed in customer bills, and what changed in how people write functions.",
    readingTime: "10 min read",
    authors: ["Diego Ferreira"],
    body: `Fluid compute shipped a year ago. The pitch was straightforward: stop billing for time your function spends waiting.

## The numbers

Across AI-heavy workloads, median compute spend fell by roughly 70%. That is not a rounding error, and it is entirely attributable to the difference between wall-clock duration and active CPU time.

## The behaviour change we did not predict

Teams stopped splitting work to avoid timeouts. Under per-duration billing, a long-running orchestration was expensive, so people decomposed it into queues and callbacks — architecture driven by the pricing model rather than by the problem.

With active CPU pricing, keeping the orchestration in one place is both simpler and cheaper. A lot of queue infrastructure quietly disappeared.`,
  },
];
