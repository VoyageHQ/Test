export interface NavLink {
  label: string;
  href: string;
  description?: string;
  badge?: string;
  icon?: string;
  external?: boolean;
}

export interface NavColumn {
  heading: string;
  links: NavLink[];
}

export const PRODUCTS_MENU: NavColumn[] = [
  {
    heading: "Agent Stack",
    links: [
      { label: "AI Gateway", href: "/docs/ai-gateway", description: "One endpoint, hundreds of models", icon: "gateway" },
      { label: "eve", href: "/docs/eve", description: "Durable backend agents", icon: "eve", badge: "New" },
      { label: "Sandbox", href: "/docs/sandbox", description: "Run untrusted code safely", icon: "sandbox" },
      { label: "AI SDK", href: "/docs/ai-sdk", description: "Streaming and tool calling", icon: "sdk" },
      { label: "Workflows", href: "/docs/workflows", description: "Durable orchestration", icon: "workflow" },
      { label: "MCP Servers", href: "/docs/mcp", description: "Tools for AI agents", icon: "mcp" },
      { label: "Agent Marketplace", href: "/marketplace", description: "Agents that ship with you", icon: "market" },
    ],
  },
  {
    heading: "Core Platform",
    links: [
      { label: "Previews", href: "/docs/deployments/environments", description: "A URL for every push", icon: "preview" },
      { label: "CI/CD", href: "/docs/git", description: "Deploy on every commit", icon: "cicd" },
      { label: "Fluid compute", href: "/docs/fluid-compute", description: "Servers, in serverless form", icon: "fluid" },
      { label: "Functions", href: "/docs/functions", description: "Compute at the edge and beyond", icon: "fn" },
      { label: "Vercel CDN", href: "/docs/cdn", description: "Global delivery network", icon: "cdn" },
      { label: "Rolling Releases", href: "/docs/rolling-releases", description: "Ship incrementally", icon: "rolling" },
      { label: "Observability", href: "/docs/observability", description: "Monitor and debug", icon: "obs" },
      { label: "Containers", href: "/docs/containers", description: "Long-running workloads", icon: "container", badge: "Beta" },
    ],
  },
  {
    heading: "Tools",
    links: [
      { label: "v0", href: "https://v0.app", description: "Generate UI with AI", icon: "v0", external: true },
      { label: "Vercel CLI", href: "/docs/cli", description: "Deploy from your terminal", icon: "cli" },
      { label: "Toolbar", href: "/docs/vercel-toolbar", description: "Inspect and comment in-browser", icon: "toolbar" },
      { label: "REST API", href: "/docs/rest-api", description: "Automate everything", icon: "api" },
      { label: "Vercel MCP", href: "/docs/mcp", description: "Connect your agent to Vercel", icon: "mcp" },
      { label: "Skills", href: "/docs/agent-resources", description: "Teach agents your stack", icon: "skills" },
    ],
  },
];

export const RESOURCES_MENU: NavColumn[] = [
  {
    heading: "Learn",
    links: [
      { label: "Documentation", href: "/docs" },
      { label: "Guides", href: "/kb" },
      { label: "Templates", href: "/templates" },
      { label: "Changelog", href: "/changelog" },
      { label: "Blog", href: "/blog" },
      { label: "Community", href: "/community" },
    ],
  },
  {
    heading: "Build",
    links: [
      { label: "Next.js", href: "/docs/frameworks/nextjs" },
      { label: "Turborepo", href: "/docs/monorepos/turborepo" },
      { label: "AI SDK", href: "/docs/ai-sdk" },
      { label: "SvelteKit", href: "/docs/frameworks/sveltekit" },
      { label: "Nuxt", href: "/docs/frameworks/nuxt" },
      { label: "Python", href: "/docs/functions/runtimes/python" },
    ],
  },
  {
    heading: "Explore",
    links: [
      { label: "Customers", href: "/customers" },
      { label: "Partners", href: "/partners" },
      { label: "Experts", href: "/experts" },
      { label: "Events", href: "/events" },
      { label: "Startups", href: "/startups" },
      { label: "Security", href: "/security" },
    ],
  },
];

export const FOOTER_COLUMNS: NavColumn[] = [
  {
    heading: "Agent Stack",
    links: [
      { label: "AI Gateway", href: "/docs/ai-gateway" },
      { label: "eve", href: "/docs/eve" },
      { label: "Sandbox", href: "/docs/sandbox" },
      { label: "AI SDK", href: "/docs/ai-sdk" },
      { label: "Workflows", href: "/docs/workflows" },
      { label: "MCP", href: "/docs/mcp" },
    ],
  },
  {
    heading: "Core Platform",
    links: [
      { label: "Previews", href: "/docs/deployments/environments" },
      { label: "CI/CD", href: "/docs/git" },
      { label: "Fluid compute", href: "/docs/fluid-compute" },
      { label: "Functions", href: "/docs/functions" },
      { label: "CDN", href: "/docs/cdn" },
      { label: "Observability", href: "/docs/observability" },
      { label: "Domains", href: "/docs/domains" },
      { label: "Storage", href: "/docs/storage" },
    ],
  },
  {
    heading: "Security",
    links: [
      { label: "Web Application Firewall", href: "/docs/vercel-firewall/vercel-waf" },
      { label: "DDoS Mitigation", href: "/docs/security/ddos-mitigation" },
      { label: "Bot Management", href: "/docs/bot-management" },
      { label: "BotID", href: "/docs/botid" },
      { label: "Passport", href: "/docs/passport" },
      { label: "Deployment Protection", href: "/docs/deployment-protection" },
    ],
  },
  {
    heading: "Tools",
    links: [
      { label: "v0", href: "https://v0.app", external: true },
      { label: "CLI", href: "/docs/cli" },
      { label: "Toolbar", href: "/docs/vercel-toolbar" },
      { label: "REST API", href: "/docs/rest-api" },
      { label: "Marketplace", href: "/marketplace" },
      { label: "Templates", href: "/templates" },
    ],
  },
  {
    heading: "Frameworks",
    links: [
      { label: "Next.js", href: "/docs/frameworks/nextjs" },
      { label: "SvelteKit", href: "/docs/frameworks/sveltekit" },
      { label: "Nuxt", href: "/docs/frameworks/nuxt" },
      { label: "Astro", href: "/docs/frameworks/astro" },
      { label: "Remix", href: "/docs/frameworks/remix" },
      { label: "Turborepo", href: "/docs/monorepos/turborepo" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Blog", href: "/blog" },
      { label: "Changelog", href: "/changelog" },
      { label: "Customers", href: "/customers" },
      { label: "Enterprise", href: "/enterprise" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Documentation", href: "/docs" },
      { label: "Guides", href: "/kb" },
      { label: "Help", href: "/help" },
      { label: "Community", href: "/community" },
      { label: "Pricing", href: "/pricing" },
      { label: "Status", href: "/status" },
    ],
  },
  {
    heading: "Legal & Trust",
    links: [
      { label: "Privacy Policy", href: "/legal/privacy-policy" },
      { label: "Terms of Service", href: "/legal/terms" },
      { label: "DPA", href: "/legal/dpa" },
      { label: "SLA", href: "/legal/sla" },
      { label: "Trust Center", href: "/trust" },
      { label: "Security", href: "/security" },
    ],
  },
];

/* --------------------------------------------------------------- Customers */

export interface LogoEntry {
  name: string;
  /** Simple wordmark rendering keeps the replica free of third-party assets. */
  weight?: number;
  tracking?: string;
  italic?: boolean;
  uppercase?: boolean;
}

export const CUSTOMER_LOGOS: LogoEntry[] = [
  { name: "Notion", weight: 700 },
  { name: "Zapier", weight: 700 },
  { name: "Mintlify", weight: 600 },
  { name: "Runway", weight: 500, tracking: "0.2em", uppercase: true },
  { name: "Stripe", weight: 700 },
  { name: "Adobe", weight: 700 },
  { name: "Under Armour", weight: 600, uppercase: true },
  { name: "Chick-fil-A", weight: 600 },
  { name: "Nintendo", weight: 600 },
  { name: "Zola", weight: 600 },
  { name: "Loom", weight: 700 },
  { name: "Ramp", weight: 700 },
  { name: "Sonos", weight: 600, uppercase: true, tracking: "0.15em" },
  { name: "Parachute", weight: 400, uppercase: true, tracking: "0.25em" },
  { name: "Leonardo.Ai", weight: 500 },
  { name: "Whoop", weight: 700, uppercase: true },
];

export interface CaseStudy {
  company: string;
  headline: string;
  metric: string;
  metricLabel: string;
  quote: string;
  author: string;
  role: string;
  features: string[];
  accent: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    company: "Notion",
    headline: "Notion powers millions of agent conversations daily on Vercel",
    metric: "12M+",
    metricLabel: "agent conversations per day",
    quote:
      "Vercel lets us treat agents like any other product surface. Durable workflows and sandboxes mean we ship autonomous features without standing up new infrastructure.",
    author: "Priya Nair",
    role: "Head of AI Platform, Notion",
    features: ["Durable Orchestration", "Sandboxed Environments", "AI Gateway", "Fluid compute"],
    accent: "#0a72ef",
  },
  {
    company: "Zapier",
    headline: "Zapier serves over 100 million monthly website visits on Vercel",
    metric: "100M+",
    metricLabel: "monthly website visits",
    quote:
      "We moved our marketing surface to Vercel and cut our time to publish from hours to minutes. Preview deployments changed how the whole company reviews work.",
    author: "Sam Okafor",
    role: "Director of Web Engineering, Zapier",
    features: ["Global Delivery", "Deployment Environments", "Serverless Functions", "Web Application Firewall"],
    accent: "#ff5b4f",
  },
  {
    company: "Mintlify",
    headline: "Mintlify powers documentation for over 20,000 companies on Vercel",
    metric: "20,000+",
    metricLabel: "documentation sites hosted",
    quote:
      "Multi-tenancy on Vercel is a solved problem for us. Domain management and per-tenant SSL certificates are handled by the platform, so we ship features instead of plumbing.",
    author: "Alex Chen",
    role: "Co-founder, Mintlify",
    features: ["Tenant Isolation", "Domain Management", "Custom SSL Certificates", "Preview URLs"],
    accent: "#de1d8d",
  },
];

export interface ShippedItem {
  name: string;
  tagline: string;
  description: string;
  href: string;
  badge: string;
}

export const RECENTLY_SHIPPED: ShippedItem[] = [
  {
    name: "eve",
    tagline: "Durable agents framework",
    description:
      "A filesystem-first framework for building durable backend AI agents that survive restarts, retries, and long-running tool calls.",
    href: "/docs/eve",
    badge: "GA",
  },
  {
    name: "Passport",
    tagline: "Identity provider security",
    description:
      "Protect deployments with Okta, Microsoft Entra ID, or any OIDC provider — no application code required.",
    href: "/docs/passport",
    badge: "GA",
  },
  {
    name: "Containers",
    tagline: "Production workloads",
    description:
      "Run long-lived processes, background workers, and custom runtimes alongside your functions on the same platform.",
    href: "/docs/containers",
    badge: "Beta",
  },
];
