"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CASE_STUDIES, CUSTOMER_LOGOS, RECENTLY_SHIPPED } from "@/lib/data/site";
import { cn } from "@/lib/utils";
import { ArrowRight, Check, GitBranch, Loader, VercelLogo } from "@/components/icons";
import { Badge, Button } from "@/components/ui";

/* ------------------------------------------------------------------- Hero */

const ROTATING = [
  "To ship apps and agents",
  "For coding agents",
  "Automated by agents who investigate errors, plan fixes, and open PRs",
];

export function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % ROTATING.length), 3200);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative overflow-hidden border-b border-gray-400">
      <div className="pointer-events-none absolute inset-0 grid-bg" aria-hidden />
      <div className="relative mx-auto max-w-[1400px] px-4 pb-20 pt-20 sm:px-6 sm:pt-28">
        <div className="mx-auto max-w-3xl text-center">
          <Link
            href="/changelog"
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-gray-400 bg-background-100 py-1 pl-1 pr-3 text-[13px] text-gray-900 transition-colors hover:border-gray-500"
          >
            <Badge variant="inverted">New</Badge>
            Vercel Passport is now generally available
            <ArrowRight size={12} />
          </Link>

          <h1 className="text-display-1 gradient-text">Agentic Infrastructure</h1>

          <div className="relative mx-auto mt-6 h-16 max-w-2xl sm:h-14">
            {ROTATING.map((line, i) => (
              <p
                key={line}
                className={cn(
                  "absolute inset-0 text-lg leading-relaxed text-gray-900 transition-all duration-500 sm:text-xl",
                  i === index ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
                )}
              >
                {line}
              </p>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button href="/new" size="large">
              Deploy now
            </Button>
            <Button href="/contact" variant="secondary" size="large">
              Talk to sales
            </Button>
          </div>

          <p className="mt-6 font-mono text-[13px] text-gray-700">
            $ npm i -g vercel && vercel deploy
          </p>
        </div>

        <DeployDemo />
      </div>
    </section>
  );
}

/* ----------------------------------------------- Animated deployment demo */

const DEMO_STEPS = [
  { label: "Cloning github.com/acme-inc/storefront", duration: 1100 },
  { label: "Installing dependencies", duration: 1600 },
  { label: "Building with Next.js 15.5.4", duration: 2200 },
  { label: "Uploading build outputs", duration: 1200 },
  { label: "Assigning domains", duration: 900 },
];

function DeployDemo() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) {
      const reset = setTimeout(() => {
        setStep(0);
        setDone(false);
      }, 4000);
      return () => clearTimeout(reset);
    }
    const t = setTimeout(() => {
      if (step < DEMO_STEPS.length - 1) setStep((s) => s + 1);
      else setDone(true);
    }, DEMO_STEPS[step].duration);
    return () => clearTimeout(t);
  }, [step, done]);

  return (
    <div className="mx-auto mt-16 max-w-3xl">
      <div className="overflow-hidden rounded-xl border border-gray-400 bg-background-100 shadow-large">
        <div className="flex items-center gap-3 border-b border-gray-400 bg-background-200 px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-gray-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-gray-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-gray-400" />
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-900">
            <GitBranch size={12} />
            <span className="font-mono">acme-inc/storefront</span>
            <span className="text-gray-700">·</span>
            <span className="font-mono">main</span>
          </div>
          <div className="ml-auto">
            {done ? (
              <Badge variant="green-subtle">Ready</Badge>
            ) : (
              <Badge variant="amber-subtle">Building</Badge>
            )}
          </div>
        </div>

        <div className="p-5 font-mono text-[13px]">
          {DEMO_STEPS.map((s, i) => {
            const state = done || i < step ? "done" : i === step ? "active" : "pending";
            return (
              <div
                key={s.label}
                className={cn(
                  "flex items-center gap-3 py-1.5 transition-opacity duration-300",
                  state === "pending" ? "opacity-30" : "opacity-100"
                )}
              >
                <span className="w-4 shrink-0">
                  {state === "done" ? (
                    <Check size={13} className="text-green-700" />
                  ) : state === "active" ? (
                    <Loader size={13} className="text-gray-900" />
                  ) : (
                    <span className="block h-1 w-1 rounded-full bg-gray-600" />
                  )}
                </span>
                <span className={state === "done" ? "text-gray-900" : "text-gray-1000"}>{s.label}</span>
              </div>
            );
          })}

          {done && (
            <div className="mt-4 flex animate-fade-in items-center gap-2 border-t border-gray-300 pt-4">
              <VercelLogo size={12} className="text-gray-1000" />
              <span className="text-gray-1000">Production:</span>
              <a href="/dashboard" className="text-blue-900 hover:underline">
                https://acme.com
              </a>
              <span className="ml-auto text-gray-700">7s</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Logo cloud */

export function LogoCloud() {
  const doubled = [...CUSTOMER_LOGOS, ...CUSTOMER_LOGOS];

  return (
    <section className="border-b border-gray-400 py-14">
      <p className="mb-10 text-center text-sm text-gray-900">
        Trusted by the teams building the most demanding products on the web
      </p>
      <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="flex w-max animate-marquee items-center gap-14 px-7">
          {doubled.map((logo, i) => (
            <span
              key={`${logo.name}-${i}`}
              className="whitespace-nowrap text-xl text-gray-700 transition-colors hover:text-gray-1000"
              style={{
                fontWeight: logo.weight ?? 600,
                letterSpacing: logo.tracking ?? "-0.02em",
                textTransform: logo.uppercase ? "uppercase" : "none",
                fontStyle: logo.italic ? "italic" : "normal",
              }}
            >
              {logo.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- Feature grid */

const FEATURES = [
  {
    title: "Deploy in your native language",
    body: "Ship with Vercel's API, CLI, MCP server, and Skills. Agents talk to the platform the same way you do.",
    span: "lg:col-span-2",
  },
  {
    title: "Sandboxed VMs",
    body: "Run untrusted, model-generated code in ephemeral microVMs with hard isolation boundaries.",
    span: "",
  },
  {
    title: "Durable backends",
    body: "Workflows that survive restarts, retries, and hour-long tool calls without a queue to babysit.",
    span: "",
  },
  {
    title: "Hundreds of models, one endpoint",
    body: "AI Gateway routes across providers with automatic failover, spend budgets, and per-request observability.",
    span: "lg:col-span-2",
  },
];

export function FeatureGrid() {
  return (
    <section className="border-b border-gray-400 py-20">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-display-3 text-gray-1000">
            Infrastructure that agents can drive
          </h2>
          <p className="mt-4 text-base leading-relaxed text-gray-900">
            The same primitives your team uses, exposed in a form autonomous systems can call
            safely and repeatedly.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className={cn(
                "group relative overflow-hidden rounded-xl border border-gray-400 bg-background-100 p-6 transition-colors hover:border-gray-500",
                f.span
              )}
            >
              <h3 className="text-heading-2 text-gray-1000">{f.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-gray-900">{f.body}</p>
              <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gray-200 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-60" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- Case studies */

export function CaseStudies() {
  const [active, setActive] = useState(0);
  const study = CASE_STUDIES[active];

  return (
    <section className="border-b border-gray-400 py-20">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
          {CASE_STUDIES.map((s, i) => (
            <button
              key={s.company}
              onClick={() => setActive(i)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                i === active
                  ? "bg-gray-1000 text-background-100"
                  : "text-gray-900 hover:bg-gray-100 hover:text-gray-1000"
              )}
            >
              {s.company}
            </button>
          ))}
        </div>

        <div key={study.company} className="grid animate-fade-in gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-display-3 text-gray-1000">{study.headline}</h2>
            <blockquote className="mt-6 border-l-2 pl-5 text-base leading-relaxed text-gray-900" style={{ borderColor: study.accent }}>
              &ldquo;{study.quote}&rdquo;
            </blockquote>
            <p className="mt-4 text-sm text-gray-1000">
              {study.author}
              <span className="text-gray-700"> — {study.role}</span>
            </p>
            <Link
              href="/customers"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-gray-1000 hover:underline"
            >
              Read the case study <ArrowRight size={14} />
            </Link>
          </div>

          <div className="rounded-xl border border-gray-400 bg-background-200 p-8">
            <p className="text-[56px] font-semibold leading-none tracking-[-0.04em]" style={{ color: study.accent }}>
              {study.metric}
            </p>
            <p className="mt-2 text-sm text-gray-900">{study.metricLabel}</p>

            <div className="mt-8 grid gap-2 sm:grid-cols-2">
              {study.features.map((f) => (
                <div
                  key={f}
                  className="flex items-center gap-2 rounded-lg border border-gray-400 bg-background-100 px-3 py-2.5 text-[13px] text-gray-1000"
                >
                  <Check size={13} className="shrink-0 text-green-700" />
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- Recently shipped */

export function RecentlyShipped() {
  return (
    <section className="border-b border-gray-400 py-20">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <h2 className="text-display-3 text-gray-1000">Recently shipped</h2>
            <p className="mt-3 text-base text-gray-900">
              We ship every day. Here is what landed most recently.
            </p>
          </div>
          <Link
            href="/changelog"
            className="hidden shrink-0 items-center gap-1.5 text-sm font-medium text-gray-1000 hover:underline sm:flex"
          >
            View changelog <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {RECENTLY_SHIPPED.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="group flex flex-col rounded-xl border border-gray-400 bg-background-100 p-6 transition-colors hover:border-gray-500"
            >
              <div className="flex items-center gap-2">
                <h3 className="text-heading-1 text-gray-1000">{item.name}</h3>
                <Badge variant={item.badge === "GA" ? "green-subtle" : "amber-subtle"}>
                  {item.badge}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-gray-700">{item.tagline}</p>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-gray-900">{item.description}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-gray-1000">
                Learn more
                <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- Stats band */

const STATS = [
  { value: "45B+", label: "requests served weekly" },
  { value: "119", label: "edge regions worldwide" },
  { value: "99.99%", label: "enterprise uptime SLA" },
  { value: "<50ms", label: "median global TTFB" },
];

export function StatsBand() {
  return (
    <section className="border-b border-gray-400 py-16">
      <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-8 px-4 sm:px-6 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="text-center">
            <p className="text-display-3 text-gray-1000">{s.value}</p>
            <p className="mt-2 text-sm text-gray-900">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Final CTA */

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden py-24">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" aria-hidden />
      <div className="relative mx-auto max-w-2xl px-4 text-center sm:px-6">
        <h2 className="text-display-2 gradient-text">Ready to deploy?</h2>
        <p className="mt-5 text-lg leading-relaxed text-gray-900">
          Start building with a free account. Speak to an expert for your{" "}
          <span className="text-gray-1000">Pro</span> or{" "}
          <span className="text-gray-1000">Enterprise</span> needs.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button href="/signup" size="large">
            Start Deploying
          </Button>
          <Button href="/contact" variant="secondary" size="large">
            Talk to an Expert
          </Button>
        </div>
        <p className="mt-8 text-sm text-gray-700">
          Explore Vercel Enterprise with an interactive product tour, trial, or a personalized demo.
        </p>
      </div>
    </section>
  );
}
