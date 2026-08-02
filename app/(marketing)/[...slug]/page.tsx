import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Button } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { CUSTOMER_LOGOS } from "@/lib/data/site";
import { ArrowRight } from "@/components/icons";

/**
 * Long-tail marketing routes. Each entry gets a real page so nothing in the
 * navigation or footer dead-ends.
 */
const PAGES: Record<string, { title: string; description: string; body: string }> = {
  customers: {
    title: "Customers",
    description: "Teams that build their most important products on Vercel.",
    body: `## Why teams move

The pattern is consistent. A team adopts Vercel for one surface — usually marketing or documentation — because the review workflow is better. Preview deployments turn every pull request into something a designer, a writer, and a PM can all look at without asking an engineer to run anything.

Six months later the application follows.

## What changes

- **Deployment frequency** goes up, typically by an order of magnitude, because deploying stops being an event.
- **Review latency** drops, because feedback happens on the URL rather than in a meeting.
- **Infrastructure headcount** gets redeployed onto product work.

## Case studies

Read how [Notion](/customers), [Zapier](/customers), and [Mintlify](/customers) run their production workloads on Vercel.`,
  },
  partners: {
    title: "Partners",
    description: "Agencies, technology partners, and system integrators building on Vercel.",
    body: `## Partner programs

**Solution Partners** — agencies and consultancies that design, build, and migrate applications onto Vercel.

**Technology Partners** — products that integrate with Vercel through the [Marketplace](/marketplace), from databases to observability tools.

**Enterprise Partners** — system integrators delivering large-scale migrations with dedicated Vercel support.

## Becoming a partner

Partners get co-marketing, early access to platform features, a dedicated partner manager, and joint architecture reviews for shared customers.`,
  },
  experts: {
    title: "Experts",
    description: "Vetted agencies and freelancers who build on Vercel.",
    body: `## Find help

Vercel Experts are independently vetted agencies and freelancers with demonstrated production experience on the platform. Filter by region, framework, and specialization — commerce, AI, content, or platform migration.

## Becoming an Expert

Applications are reviewed quarterly. We look for shipped production work on Vercel, references from previous clients, and demonstrated depth in at least one framework.`,
  },
  events: {
    title: "Events",
    description: "Conferences, meetups, and workshops from the Vercel community.",
    body: `## Upcoming

**Vercel Ship** — our annual product conference, streamed live and free to attend.

**Next.js Conf** — the yearly gathering for the Next.js community.

**Local meetups** — community-run events in over 40 cities.

## Host a meetup

We support community organizers with speakers, swag, and venue costs.`,
  },
  startups: {
    title: "Startups",
    description: "Credits, support, and infrastructure for early-stage companies.",
    body: `## Vercel for Startups

Eligible early-stage companies receive platform credits, onboarding support from a solutions architect, and access to partner offers across the ecosystem.

## Eligibility

- Raised less than $5M in total funding
- Founded within the last three years
- Not a current Vercel Enterprise customer

## What you get

- Platform credits toward Pro usage
- A technical onboarding session
- Access to the startup community Slack`,
  },
  community: {
    title: "Community",
    description: "Where the Vercel and Next.js communities gather.",
    body: `## Where to find us

- **GitHub Discussions** — for framework questions and feature proposals
- **Discord** — real-time help from other developers
- **X** — release announcements and platform status

## Contributing

Next.js, Turborepo, the AI SDK, SWR, and Geist are all open source. Issues labelled \`good first issue\` are a reasonable entry point.

## Code of conduct

Every Vercel community space operates under the Contributor Covenant.`,
  },
  help: {
    title: "Help Center",
    description: "Answers to common questions about using Vercel.",
    body: `## Popular topics

- [Why is my deployment failing?](/docs/builds/managing-builds)
- [How do I add a custom domain?](/docs/domains/add-a-domain)
- [How does usage-based billing work?](/pricing)
- [How do I roll back a bad deployment?](/docs/instant-rollback)
- [How do I configure environment variables?](/docs/environment-variables)

## Contacting support

Pro customers can open a ticket from the dashboard. Enterprise customers should use their dedicated Slack Connect channel for anything time-sensitive.

## Status

Check [status](/status) before opening a ticket — if something platform-wide is degraded, it will be posted there first.`,
  },
  about: {
    title: "About Vercel",
    description: "The company behind Next.js and the Frontend Cloud.",
    body: `## What we do

Vercel provides the developer tools and cloud infrastructure to build, scale, and secure a faster, more personalized web.

We create and maintain Next.js, the React framework used by teams at every scale, along with Turborepo, the AI SDK, SWR, and the Geist design system.

## How we work

We ship every day. Everything we build runs on the same platform our customers use — there is no internal fork, no special path, and no separate infrastructure.

## Where we are

Vercel is a remote-first company with team members across more than 20 countries, and offices in San Francisco and New York.`,
  },
  careers: {
    title: "Careers",
    description: "Build the platform the web runs on.",
    body: `## Working at Vercel

We are remote-first, asynchronous by default, and biased toward shipping. Most teams operate on a weekly cadence with a public changelog as the forcing function.

## Open roles

Engineering, design, developer relations, sales, and support roles are posted continuously across the Americas, EMEA, and APAC.

## Benefits

- Fully remote with a home office stipend
- Comprehensive health coverage
- Meaningful equity
- Annual company offsite
- Unlimited paid time off with a mandatory minimum`,
  },
  security: {
    title: "Security",
    description: "How Vercel protects your applications and your data.",
    body: `## Platform security

Every deployment sits behind always-on DDoS mitigation and the [Vercel WAF](/docs/vercel-firewall/vercel-waf). TLS is terminated at the edge with certificates issued and renewed automatically.

## Application security

- [Deployment Protection](/docs/deployment-protection) restricts who can view a deployment
- [Passport](/docs/passport) puts your identity provider in front of any environment
- [BotID](/docs/botid) blocks sophisticated automation without user-visible challenges
- [RBAC](/docs/rbac) controls who can do what within your team

## Reporting a vulnerability

We operate a coordinated disclosure program. Report suspected vulnerabilities to our security team; we acknowledge within one business day.

## Compliance

SOC 2 Type II, ISO 27001, ISO 27018, PCI DSS, HIPAA, and GDPR. Reports are available through the [Trust Center](/trust).`,
  },
  trust: {
    title: "Trust Center",
    description: "Compliance reports, subprocessors, and security documentation.",
    body: `## Available documentation

- SOC 2 Type II report (under NDA)
- ISO 27001 and ISO 27018 certificates
- PCI DSS Attestation of Compliance
- Penetration test executive summary
- Data Processing Agreement
- Subprocessor list

## Subprocessors

We publish a current list of subprocessors and notify customers before adding a new one.

## Uptime

Enterprise plans carry a 99.99% uptime SLA with service credits. Historical uptime is published on the [status page](/status).`,
  },
  marketplace: {
    title: "Marketplace",
    description: "Databases, observability, CMSs, and agents that integrate with Vercel.",
    body: `## Native integrations

Marketplace products provision from your Vercel dashboard, bill through your Vercel invoice, and inject their environment variables into your project automatically.

## Categories

Storage, observability, content management, authentication, commerce, testing, and agents.

## Building an integration

The integration API supports OAuth installation, resource provisioning, environment variable injection, and usage reporting for billing.`,
  },
  status: {
    title: "Status",
    description: "Current operational status of the Vercel platform.",
    body: `## All systems normal

Every component is operating within normal parameters.

| Component | Status |
| --- | --- |
| Vercel CDN | Operational |
| Builds | Operational |
| Functions | Operational |
| AI Gateway | Operational |
| Dashboard | Operational |
| REST API | Operational |
| Domains and DNS | Operational |
| Storage | Operational |

## Uptime, last 90 days

| Component | Uptime |
| --- | --- |
| Vercel CDN | 100.00% |
| Builds | 99.98% |
| Functions | 99.99% |
| AI Gateway | 99.97% |

## Subscribe

Subscribe to incident notifications by email, RSS, or webhook.`,
  },
  kb: {
    title: "Knowledge Base",
    description: "In-depth guides, videos, and tutorials.",
    body: `## Guides by topic

- **[Agent Stack](/docs/eve)** — build AI agents, integrate language models, deploy AI-powered apps
- **[Backend](/docs/functions)** — server-side patterns, API routes, database connections, compute
- **[Domains](/docs/domains)** — manage domains and DNS records for your projects
- **[Security](/docs/security)** — authentication, firewall rules, and compliance
- **[CDN](/docs/cdn)** — cache content globally, route requests, run compute close to your data
- **[Migrations](/docs)** — bring existing apps, agents, and workflows to Vercel`,
  },
};

const LEGAL: Record<string, { title: string; body: string }> = {
  "legal/privacy-policy": {
    title: "Privacy Policy",
    body: `This is a local replica of vercel.com built for demonstration. It collects nothing, transmits nothing, and stores only your theme preference and dashboard state in your own browser's local storage.

## What the real policy covers

Vercel's actual privacy policy describes the categories of personal data collected, the legal bases for processing, retention periods, international transfer mechanisms, and the rights available to data subjects under GDPR and CCPA.

## Your data in this replica

- **Theme preference** — stored under \`vercel-replica-theme\`
- **Dashboard state** — stored under \`vercel-replica-state-v1\`

Both live entirely in your browser. Clearing site data removes them.`,
  },
  "legal/terms": {
    title: "Terms of Service",
    body: `This is a local replica of vercel.com built for demonstration purposes. It is not affiliated with Vercel Inc., and no service is being provided under these terms.

## The real terms

Vercel's actual Terms of Service govern account creation, acceptable use, payment and billing, intellectual property, warranties and disclaimers, limitation of liability, and dispute resolution.

## This replica

The source is provided as-is, for local use only.`,
  },
  "legal/dpa": {
    title: "Data Processing Agreement",
    body: `This replica processes no data on anyone's behalf.

## The real DPA

Vercel's Data Processing Agreement is offered to customers who act as data controllers under GDPR. It incorporates the Standard Contractual Clauses, lists subprocessors, and specifies security measures, breach notification timelines, and audit rights.

Enterprise customers can request a countersigned copy through the Trust Center.`,
  },
  "legal/sla": {
    title: "Service Level Agreement",
    body: `## Availability commitment

Enterprise plans carry a **99.99%** monthly uptime commitment for the Vercel CDN and Functions.

| Monthly uptime | Service credit |
| --- | --- |
| < 99.99% | 10% |
| < 99.9% | 25% |
| < 99.0% | 50% |

## Exclusions

Scheduled maintenance announced at least 72 hours in advance, factors outside Vercel's reasonable control, and issues caused by customer application code are excluded from the calculation.

## Claiming credits

Submit a claim within 30 days of the incident through your Customer Success Manager.`,
  },
};

export function generateStaticParams() {
  return [...Object.keys(PAGES), ...Object.keys(LEGAL)].map((slug) => ({
    slug: slug.split("/"),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const key = (await params).slug.join("/");
  const page = PAGES[key];
  if (page) return { title: page.title, description: page.description };
  const legal = LEGAL[key];
  if (legal) return { title: legal.title };
  return { title: "Page not found" };
}

export default async function CatchAllPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const key = (await params).slug.join("/");
  const page = PAGES[key];
  const legal = LEGAL[key];

  if (!page && !legal) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-32 text-center sm:px-6">
        <Badge variant="gray-subtle" size="md">
          404
        </Badge>
        <h1 className="mt-6 text-display-3 text-gray-1000">This page could not be found</h1>
        <p className="mt-4 text-base text-gray-900">
          The page <code className="font-mono text-gray-1000">/{key}</code> does not exist in this
          replica.
        </p>
        <div className="mt-8 flex gap-3">
          <Button href="/">Back home</Button>
          <Button href="/docs" variant="secondary">
            Read the docs
          </Button>
        </div>
      </div>
    );
  }

  const title = page?.title ?? legal!.title;
  const body = page?.body ?? legal!.body;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-display-3 text-gray-1000">{title}</h1>
      {page?.description && <p className="mt-4 text-lg text-gray-900">{page.description}</p>}

      <div className="mt-10">
        <Markdown content={body} />
      </div>

      {key === "customers" && (
        <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-5 border-t border-gray-400 pt-10">
          {CUSTOMER_LOGOS.slice(0, 12).map((l) => (
            <span
              key={l.name}
              className="text-base text-gray-700"
              style={{
                fontWeight: l.weight ?? 600,
                textTransform: l.uppercase ? "uppercase" : "none",
              }}
            >
              {l.name}
            </span>
          ))}
        </div>
      )}

      <div className="mt-14 flex flex-wrap items-center gap-4 border-t border-gray-400 pt-8">
        <Link
          href="/contact"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-1000 hover:underline"
        >
          Talk to our team <ArrowRight size={13} />
        </Link>
        <Link href="/docs" className="text-sm text-gray-900 hover:text-gray-1000">
          Documentation
        </Link>
      </div>
    </div>
  );
}
