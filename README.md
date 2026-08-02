# Vercel replica (localhost)

A high-fidelity local replica of **vercel.com** — the marketing site, the documentation,
and a working dashboard — built with Next.js 15, TypeScript, and Tailwind CSS v4.

Everything runs offline. There is no backend, no network access, and no account: the
dashboard is driven by a seeded client-side store that persists to your browser's
`localStorage`.

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

## What's here

### Marketing site

| Route | Notes |
| --- | --- |
| `/` | Hero with rotating subheadline, animated deployment demo, logo marquee, tabbed case studies, stats, CTA |
| `/pricing` | Hobby / Pro / Enterprise, a 7-section comparison table, and an 11-question FAQ accordion |
| `/templates` | 44 templates with working multi-facet filters (use case, framework, CSS, database) and search |
| `/enterprise` | Pillars, compliance grid, outcome stats |
| `/docs/**` | 78 pages across 13 sections, with sidebar search, table of contents with scroll spy, and prev/next |
| `/changelog`, `/changelog/[slug]` | Timeline plus full entries |
| `/blog`, `/blog/[slug]` | Featured post, grid, article view with TOC |
| `/contact` | Validating form |
| `/login`, `/signup` | Provider and email flows that land you in the dashboard |
| `/customers`, `/security`, `/trust`, `/status`, `/legal/*`, … | Long-tail pages so nothing in the nav or footer dead-ends |

### Dashboard

| Route | Notes |
| --- | --- |
| `/dashboard` | Projects grid/list, search, sort, favorites, delete-with-confirmation |
| `/new` | Two-step import: pick a repo (or arrive from a template), configure build settings and env vars, deploy |
| `/dashboard/[project]` | Production deployment card, repository info, active branches, build stats, instant rollback |
| `/dashboard/[project]/deployments` | Filter by environment, status, and branch; redeploy, promote, cancel, delete |
| `/dashboard/[project]/deployments/[id]` | **Live streaming build logs** with timestamps, search, follow-tail, and download |
| `/dashboard/[project]/analytics` | Traffic chart plus six breakdown tabs and CSV export |
| `/dashboard/[project]/speed-insights` | Real Experience score ring, Core Web Vitals meters, per-route table |
| `/dashboard/[project]/logs` | Live-tailing runtime logs with expandable request detail |
| `/dashboard/[project]/observability` | Requests, latency percentiles, status codes, top paths, regions |
| `/dashboard/[project]/firewall` | Custom rule builder, Attack Challenge Mode, managed protections |
| `/dashboard/[project]/settings/**` | General, Domains, Environment Variables, Git, Functions, Deployment Protection, Security, Advanced |
| `/dashboard/team/**` | Domains, Usage, Storage, Integrations, Activity, Observability, AI Gateway, Team Settings, Account |

### Things that actually work

- **Deploying.** Creating a project or hitting Redeploy starts a simulated build that streams
  a realistic Next.js log line by line and advances `QUEUED → INITIALIZING → BUILDING →
  UPLOADING → READY`. Cancel mid-build and it stops.
- **Instant rollback / promote.** Re-aliases production to another deployment without a rebuild,
  exactly like the routing-change model the real platform uses.
- **Command menu** (`⌘K` / `Ctrl-K`) with fuzzy search over projects, teams, navigation, and theme.
- **Team switching** across three seeded teams (Pro, Hobby, Enterprise) — projects, usage, and
  plan-gated settings all change with it.
- **CRUD** on domains (with DNS instructions and verification), environment variables, firewall
  rules, storage stores, integrations, team members, and access tokens.
- **Theme switching** — light, dark, and system, with no flash on first paint.
- **Persistence.** State survives reloads. "Reset demo data" in the dashboard footer restores the seed.

## How it's built

```
app/
  (marketing)/     marketing site + docs (mostly static, prerendered)
  (dashboard)/     dashboard shell, projects, project detail, team pages
  (auth)/          login and signup
  globals.css      Geist design tokens bridged into Tailwind v4
components/
  ui.tsx           the Geist primitive set
  icons.tsx        inline SVG icon set
  markdown.tsx     dependency-free Markdown renderer with syntax highlighting
  dashboard/       shell, command menu, charts, status indicators, settings shells
  marketing/       nav with mega-menus, footer, home sections
lib/
  data/            types, seed data, build-log generator, docs, templates, posts
  store.tsx        client store, actions, and the build simulator
```

### Design system

Geist is reproduced as CSS custom properties (`--ds-gray-100` … `--ds-gray-1000`, plus blue,
red, amber, green, purple, pink, teal scales) declared once on `:root` and again on `.dark`,
then bridged into Tailwind with `@theme inline`. That means a single set of utility classes
(`bg-background-100`, `text-gray-1000`, `border-gray-400`) is theme-correct in both modes.

Type uses Geist Sans and Geist Mono via `next/font`, with the aggressive negative tracking
(`-0.05em` at display sizes) that gives Vercel's headlines their compressed look.

### Notable implementation details

- **No hydration mismatch.** The store seeds after mount and the dashboard layout gates its
  subtree until it's ready, so relative timestamps and generated IDs never differ between
  server and client markup.
- **Deterministic mock data.** Analytics, Speed Insights, runtime logs, and usage are generated
  from a seeded PRNG keyed on the project or team ID, so the same project always shows the
  same numbers.
- **Log storage.** Finished builds drop their log lines before persisting and regenerate them
  on demand, keeping the `localStorage` payload small.
- **Charts** are hand-built SVG — no charting dependency.

## Deliberate differences from the real thing

- Authentication is theatre. Any provider button signs you in.
- Nothing is deployed. Builds, domain verification, and domain registration are simulated.
- Third-party logos are rendered as wordmarks rather than copied brand assets.
- Team-level pages live under `/dashboard/team/*` (Vercel uses `/[team]/~/*`), so `team` is a
  reserved project name.

## Dependencies

`next`, `react`, `react-dom`, `geist`, `tailwindcss`. Everything else — icons, charts,
Markdown rendering, the command menu, modals, and toasts — is written in this repo.
