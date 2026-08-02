import type { Metadata } from "next";
import { Badge, Button } from "@/components/ui";
import { Check, Globe, Lock, Shield, Users, Zap, Gauge } from "@/components/icons";
import { CUSTOMER_LOGOS } from "@/lib/data/site";

export const metadata: Metadata = {
  title: "Enterprise",
  description:
    "Critical security, performance, observability, platform SLAs, and support for the world's largest teams.",
};

const PILLARS = [
  {
    icon: <Shield size={20} />,
    title: "Security by default",
    body: "Managed WAF rulesets, always-on DDoS mitigation, bot management, and SOC 2 Type II, ISO 27001, PCI DSS, and HIPAA compliance.",
  },
  {
    icon: <Gauge size={20} />,
    title: "Performance at scale",
    body: "Multi-region compute with automatic failover, provisioned concurrency, and a 99.99% uptime SLA backed by financial guarantees.",
  },
  {
    icon: <Users size={20} />,
    title: "Governance",
    body: "SAML SSO, SCIM directory sync, granular RBAC, guest access controls, and a complete audit log of every action on your account.",
  },
  {
    icon: <Globe size={20} />,
    title: "Global delivery",
    body: "119 edge regions, custom certificate management, and traffic steering that keeps requests close to your data.",
  },
  {
    icon: <Zap size={20} />,
    title: "Dedicated support",
    body: "A named Customer Success Manager, a Slack Connect channel, guaranteed response times, and architecture reviews before launch.",
  },
  {
    icon: <Lock size={20} />,
    title: "Data residency",
    body: "Pin compute and logs to specific geographies to satisfy regional data handling requirements.",
  },
];

const COMPLIANCE = [
  "SOC 2 Type II",
  "ISO 27001",
  "ISO 27018",
  "PCI DSS",
  "HIPAA / BAA",
  "GDPR",
  "CCPA",
  "FedRAMP (in progress)",
];

const OUTCOMES = [
  { value: "98%", label: "faster builds after migrating to Vercel" },
  { value: "24x", label: "increase in deployment frequency" },
  { value: "6 mo", label: "average payback period" },
  { value: "$1.2M", label: "average annual infrastructure savings" },
];

export default function EnterprisePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-gray-400">
        <div className="pointer-events-none absolute inset-0 grid-bg" aria-hidden />
        <div className="relative mx-auto max-w-[1400px] px-4 py-24 text-center sm:px-6">
          <Badge variant="gray-subtle" size="md" className="mb-6">
            Vercel Enterprise
          </Badge>
          <h1 className="mx-auto max-w-3xl text-display-2 gradient-text">
            The platform your security team will actually approve
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-900">
            Critical security, performance, observability, platform SLAs, and support — for the
            teams shipping the most demanding products on the web.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/contact" size="large">
              Talk to Sales
            </Button>
            <Button href="/signup" variant="secondary" size="large">
              Start a Trial
            </Button>
          </div>
        </div>
      </section>

      {/* Logos */}
      <section className="border-b border-gray-400 py-12">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <p className="mb-8 text-center text-sm text-gray-900">
            Powering the web for the world&rsquo;s most demanding teams
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
            {CUSTOMER_LOGOS.slice(0, 10).map((l) => (
              <span
                key={l.name}
                className="text-lg text-gray-700"
                style={{
                  fontWeight: l.weight ?? 600,
                  letterSpacing: l.tracking ?? "-0.02em",
                  textTransform: l.uppercase ? "uppercase" : "none",
                }}
              >
                {l.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="border-b border-gray-400 py-20">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <h2 className="text-display-3 text-gray-1000">Built for the enterprise</h2>
            <p className="mt-4 text-base text-gray-900">
              Everything in Pro, plus the controls, guarantees, and support that regulated
              organizations require.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((p) => (
              <div
                key={p.title}
                className="rounded-xl border border-gray-400 bg-background-100 p-6 transition-colors hover:border-gray-500"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-gray-400 bg-background-200 text-gray-1000">
                  {p.icon}
                </div>
                <h3 className="text-heading-2 text-gray-1000">{p.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-gray-900">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Outcomes */}
      <section className="border-b border-gray-400 py-16">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {OUTCOMES.map((o) => (
              <div key={o.label} className="text-center">
                <p className="text-display-3 text-gray-1000">{o.value}</p>
                <p className="mx-auto mt-2 max-w-[200px] text-sm text-gray-900">{o.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Compliance */}
      <section className="border-b border-gray-400 py-20">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-display-3 text-gray-1000">Compliance and trust</h2>
              <p className="mt-4 text-base leading-relaxed text-gray-900">
                Vercel maintains a continuous compliance program with independent third-party
                audits. Request our latest reports, penetration test summaries, and architecture
                documentation from the Trust Center.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href="/trust" variant="secondary">
                  Visit Trust Center
                </Button>
                <Button href="/contact" variant="tertiary">
                  Request a DPA
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {COMPLIANCE.map((c) => (
                <div
                  key={c}
                  className="flex items-center gap-2.5 rounded-lg border border-gray-400 bg-background-200 px-4 py-3 text-sm text-gray-1000"
                >
                  <Check size={14} className="shrink-0 text-green-700" />
                  {c}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2 className="text-display-3 text-gray-1000">Let&rsquo;s talk about your migration</h2>
          <p className="mt-4 text-base text-gray-900">
            Our solutions architects will map your current stack, model the cost, and plan the
            cutover with you.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/contact" size="large">
              Contact Sales
            </Button>
            <Button href="/docs" variant="secondary" size="large">
              Read the docs
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
