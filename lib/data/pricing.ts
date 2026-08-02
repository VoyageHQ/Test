export interface PricingPlan {
  id: "hobby" | "pro" | "enterprise";
  name: string;
  price: string;
  priceSuffix: string;
  tagline: string;
  cta: string;
  ctaHref: string;
  ctaVariant: "primary" | "secondary";
  featuresHeading: string;
  features: string[];
  highlighted?: boolean;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "hobby",
    name: "Hobby",
    price: "Free",
    priceSuffix: "forever",
    tagline: "The perfect starting place for your web app or personal project.",
    cta: "Start Deploying",
    ctaHref: "/signup",
    ctaVariant: "secondary",
    featuresHeading: "Get started with:",
    features: [
      "Import your repo, deploy in seconds",
      "Automatic CI/CD",
      "Web Application Firewall",
      "Global, automated CDN",
      "Fluid compute",
      "DDoS Mitigation",
      "Traffic & performance insights",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$20",
    priceSuffix: "/user/month + usage",
    tagline: "Everything you need to build and scale your app.",
    cta: "Start Free Trial",
    ctaHref: "/signup?plan=pro",
    ctaVariant: "primary",
    featuresHeading: "Everything in Hobby, plus:",
    features: [
      "$20 of included usage credit",
      "Advanced spend management",
      "Team collaboration & free viewer seats",
      "Faster builds + no queues",
      "Cold start prevention",
      "Enterprise add-ons",
    ],
    highlighted: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    priceSuffix: "annual contract",
    tagline: "Critical security, performance, observability, platform SLAs, and support.",
    cta: "Contact Sales",
    ctaHref: "/contact",
    ctaVariant: "secondary",
    featuresHeading: "Everything in Pro, plus:",
    features: [
      "Guest & Team access controls",
      "SCIM & Directory Sync",
      "Managed WAF Rulesets",
      "Multi-region compute & failover",
      "99.99% SLA",
      "Advanced Support",
    ],
  },
];

export interface ComparisonRow {
  feature: string;
  hobby: string | boolean;
  pro: string | boolean;
  enterprise: string | boolean;
  note?: string;
}

export interface ComparisonSection {
  category: string;
  rows: ComparisonRow[];
}

export const COMPARISON: ComparisonSection[] = [
  {
    category: "Core",
    rows: [
      { feature: "Team members", hobby: "1", pro: "Unlimited", enterprise: "Unlimited" },
      { feature: "Projects", hobby: "200", pro: "Unlimited", enterprise: "Unlimited" },
      { feature: "Concurrent builds", hobby: "1", pro: "12", enterprise: "Custom" },
      { feature: "Build execution time", hobby: "100 hrs", pro: "400 hrs included", enterprise: "Custom" },
      { feature: "Deployments per day", hobby: "100", pro: "6,000", enterprise: "Custom" },
      { feature: "Commercial usage", hobby: false, pro: true, enterprise: true },
    ],
  },
  {
    category: "Compute",
    rows: [
      { feature: "Fluid compute", hobby: true, pro: true, enterprise: true },
      { feature: "Active CPU pricing", hobby: true, pro: true, enterprise: true },
      { feature: "Function max duration", hobby: "60s", pro: "300s", enterprise: "900s" },
      { feature: "Function memory", hobby: "2 GB", pro: "4 GB", enterprise: "Configurable" },
      { feature: "Cold start prevention", hobby: false, pro: true, enterprise: true },
      { feature: "Multi-region compute", hobby: false, pro: false, enterprise: true },
      { feature: "Containers", hobby: false, pro: true, enterprise: true },
    ],
  },
  {
    category: "Delivery",
    rows: [
      { feature: "Global CDN", hobby: true, pro: true, enterprise: true },
      { feature: "Fast data transfer", hobby: "100 GB", pro: "1 TB included", enterprise: "Custom" },
      { feature: "Edge requests", hobby: "1M", pro: "10M included", enterprise: "Custom" },
      { feature: "Image Optimization", hobby: "1K sources", pro: "10K sources", enterprise: "Custom" },
      { feature: "Incremental Static Regeneration", hobby: true, pro: true, enterprise: true },
      { feature: "Skew Protection", hobby: false, pro: "12 hours", enterprise: "7 days" },
    ],
  },
  {
    category: "Agent Stack",
    rows: [
      { feature: "AI Gateway", hobby: true, pro: true, enterprise: true },
      { feature: "Model spend budgets", hobby: false, pro: true, enterprise: true },
      { feature: "Sandbox", hobby: "5 hrs", pro: "100 hrs included", enterprise: "Custom" },
      { feature: "eve durable agents", hobby: true, pro: true, enterprise: true },
      { feature: "Workflow observability", hobby: "1 day", pro: "30 days", enterprise: "90 days" },
    ],
  },
  {
    category: "Security",
    rows: [
      { feature: "Web Application Firewall", hobby: true, pro: true, enterprise: true },
      { feature: "DDoS Mitigation", hobby: true, pro: true, enterprise: true },
      { feature: "Custom WAF rules", hobby: "3", pro: "40", enterprise: "Unlimited" },
      { feature: "Managed WAF Rulesets", hobby: false, pro: false, enterprise: true },
      { feature: "BotID", hobby: false, pro: true, enterprise: true },
      { feature: "Vercel Passport (SSO for deployments)", hobby: false, pro: true, enterprise: true },
      { feature: "SCIM & Directory Sync", hobby: false, pro: false, enterprise: true },
      { feature: "SAML SSO", hobby: false, pro: false, enterprise: true },
      { feature: "Audit logs", hobby: false, pro: false, enterprise: true },
      { feature: "HIPAA / BAA", hobby: false, pro: false, enterprise: true },
    ],
  },
  {
    category: "Observability",
    rows: [
      { feature: "Web Analytics", hobby: "2.5K events", pro: "25K events included", enterprise: "Custom" },
      { feature: "Speed Insights", hobby: "1 project", pro: "10K data points", enterprise: "Custom" },
      { feature: "Runtime logs retention", hobby: "1 hour", pro: "1 day", enterprise: "30 days" },
      { feature: "Observability Plus", hobby: false, pro: true, enterprise: true },
      { feature: "Log Drains", hobby: false, pro: true, enterprise: true },
      { feature: "Monitoring queries", hobby: false, pro: true, enterprise: true },
    ],
  },
  {
    category: "Support",
    rows: [
      { feature: "Community support", hobby: true, pro: true, enterprise: true },
      { feature: "Email support", hobby: false, pro: true, enterprise: true },
      { feature: "Uptime SLA", hobby: false, pro: false, enterprise: "99.99%" },
      { feature: "Dedicated Customer Success", hobby: false, pro: false, enterprise: true },
      { feature: "Slack Connect channel", hobby: false, pro: false, enterprise: true },
      { feature: "Custom invoicing", hobby: false, pro: false, enterprise: true },
    ],
  },
];

export const PRICING_FAQ: { question: string; answer: string }[] = [
  {
    question: "Which Vercel plan is right for me?",
    answer:
      "Hobby is free forever and is intended for personal, non-commercial projects. Pro is for teams shipping commercial applications and includes $20 of usage credit per month per member. Enterprise adds the security controls, SLAs, and support that regulated and high-traffic organizations require.",
  },
  {
    question: "Do you offer custom invoicing?",
    answer:
      "Custom invoicing and purchase orders are available on Enterprise plans. Hobby and Pro are billed to a card automatically at the end of each billing cycle.",
  },
  {
    question: "What are the limits for each plan?",
    answer:
      "Each plan includes a defined amount of managed infrastructure — builds, edge requests, data transfer, function invocations, and image optimizations. The comparison table above lists the included amounts. Anything beyond the included amount is billed as additional usage on Pro and Enterprise.",
  },
  {
    question: "I went over my included credit. What can I do?",
    answer:
      "Additional usage is billed automatically on Pro. You can set a spend amount in your team's billing settings to receive alerts, and optionally pause projects when the limit is reached so you are never surprised by a bill.",
  },
  {
    question: "Can I buy additional usage?",
    answer:
      "Yes. Pro teams can purchase additional usage in advance at a discount, or simply pay for what they use at the end of the cycle. Enterprise plans negotiate committed usage as part of the contract.",
  },
  {
    question: "I have a Hobby account, how do I upgrade to a paid plan?",
    answer:
      "Create a team from your dashboard and transfer your projects to it. Teams are on the Pro plan, and your existing deployments, domains, and environment variables move with the project.",
  },
  {
    question: "Is there a limit to how many teams I can have?",
    answer:
      "There is no limit to the number of teams you can create or belong to. Each team is billed separately based on its own plan and usage.",
  },
  {
    question: "How does Vercel calculate usage?",
    answer:
      "Usage is metered per resource: edge requests, fast data transfer, function duration measured in active CPU time, image optimization source images, and build execution minutes. You can view a live breakdown in your team's usage dashboard at any time.",
  },
  {
    question: "I want to transfer a domain name to Vercel. Is there a fee?",
    answer:
      "Transferring a domain into Vercel costs the standard renewal price for that TLD, which adds a year to the registration. There is no additional Vercel fee for the transfer itself.",
  },
  {
    question: "Do cached responses affect usage?",
    answer:
      "Cached responses served from the CDN count as edge requests and data transfer, but do not invoke your functions, so they do not incur compute charges. Improving your cache hit ratio is the single most effective way to reduce usage.",
  },
  {
    question: "How can I manage my spend?",
    answer:
      "Pro teams get advanced spend management: set a monthly spend amount, receive alerts at configurable thresholds, and choose whether to pause projects when the amount is reached. AI Gateway additionally supports per-team and per-project model spend budgets.",
  },
];
