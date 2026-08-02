import { REGION_NAMES } from "./frameworks";
import type { Framework, LogLine, Region } from "./types";
import { seededRandom } from "../utils";

export interface BuildLogInput {
  framework: Framework;
  projectName: string;
  repo: string;
  branch: string;
  commitSha: string;
  region: Region;
  seed: number;
  /** When set, the log stream ends in a failure at roughly this point. */
  fail?: boolean;
}

interface RawLine {
  text: string;
  level: LogLine["level"];
  /** Milliseconds to wait before this line appears, when streamed live. */
  delay: number;
}

const ROUTE_TABLES: Partial<Record<Framework, string[]>> = {
  nextjs: [
    "Route (app)                                Size  First Load JS",
    "┌ ○ /                                    5.42 kB         119 kB",
    "├ ○ /_not-found                            977 B         103 kB",
    "├ ƒ /api/deployments                       142 B         102 kB",
    "├ ○ /dashboard                           12.1 kB         148 kB",
    "├ ƒ /dashboard/[project]                 18.4 kB         162 kB",
    "├ ○ /docs                                 3.28 kB         113 kB",
    "├ ● /docs/[slug]                          2.91 kB         112 kB",
    "├ ○ /pricing                              4.06 kB         115 kB",
    "└ ○ /templates                            6.73 kB         121 kB",
    "+ First Load JS shared by all             102 kB",
    "  ├ chunks/4bd1b696-3a2f18c9d4e1b2a7.js  53.2 kB",
    "  ├ chunks/684-9c1e4a7b28f3d5c0.js       46.9 kB",
    "  └ other shared chunks (total)          1.94 kB",
    "",
    "○  (Static)   prerendered as static content",
    "●  (SSG)      prerendered as static HTML (uses generateStaticParams)",
    "ƒ  (Dynamic)  server-rendered on demand",
  ],
  svelte: [
    "vite v6.0.7 building SSR bundle for production...",
    "✓ 214 modules transformed.",
    ".svelte-kit/output/server/index.js         84.21 kB │ gzip: 21.42 kB",
    ".svelte-kit/output/client/_app/immutable/entry/start.js   3.12 kB",
  ],
  astro: [
    "▶ src/pages/index.astro",
    "  └─ /index.html (+21ms)",
    "▶ src/pages/blog/[slug].astro",
    "  ├─ /blog/hello-world/index.html (+8ms)",
    "  └─ /blog/second-post/index.html (+6ms)",
    "✓ Completed in 1.42s.",
  ],
};

/**
 * Produces the full ordered log stream for a deployment, mirroring the shape
 * of real Vercel build output (clone → install → build → route table →
 * output upload → cache upload).
 */
export function generateBuildLog(input: BuildLogInput): RawLine[] {
  const rand = seededRandom(input.seed);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
  const between = (min: number, max: number) => min + rand() * (max - min);
  const ms = (n: number) => `${n.toFixed(3)}ms`;

  const shortSha = input.commitSha.slice(0, 7);
  const pkgCount = Math.floor(between(180, 940));
  const installSecs = between(6, 24).toFixed(0);
  const compileSecs = between(8, 34).toFixed(1);
  const totalSecs = Math.floor(between(35, 95));
  const cacheMb = between(18, 142).toFixed(2);

  const lines: RawLine[] = [];
  const add = (text: string, level: LogLine["level"] = "info", delay = 120) =>
    lines.push({ text, level, delay });

  add(`Running build in ${REGION_NAMES[input.region] ?? input.region} – ${input.region}`, "dim", 400);
  add("Build machine configuration: 4 cores, 8 GB", "dim", 60);
  add(`Cloning github.com/${input.repo} (Branch: ${input.branch}, Commit: ${shortSha})`, "info", 300);
  add(`Cloning completed: ${ms(between(280, 980))}`, "dim", 620);

  if (rand() > 0.35) {
    add("Restored build cache from previous deployment", "dim", 340);
  } else {
    add("No build cache found", "dim", 200);
  }

  add('Running "vercel build"', "info", 260);
  add("Vercel CLI 48.2.0", "dim", 140);
  add("Installing dependencies...", "info", 420);
  add(`added ${pkgCount} packages in ${installSecs}s`, "dim", 1400);
  add("", "dim", 40);

  switch (input.framework) {
    case "nextjs": {
      add("Detected Next.js version: 15.5.4", "info", 200);
      add('Running "npm run build"', "info", 260);
      add("", "dim", 30);
      add(`> ${input.projectName}@0.1.0 build`, "dim", 60);
      add("> next build", "dim", 60);
      add("", "dim", 30);
      add("   ▲ Next.js 15.5.4", "info", 300);
      add("   - Environments: .env.production", "dim", 100);
      add("", "dim", 30);
      add("   Creating an optimized production build ...", "info", 900);
      add(` ✓ Compiled successfully in ${compileSecs}s`, "success", 1800);
      add("   Linting and checking validity of types ...", "info", 900);
      add("   Collecting page data ...", "info", 700);
      add("   Generating static pages (0/14) ...", "dim", 500);
      add(" ✓ Generating static pages (14/14)", "success", 900);
      add("   Finalizing page optimization ...", "info", 400);
      add("   Collecting build traces ...", "info", 600);
      add("", "dim", 30);
      break;
    }
    case "eve": {
      add("Detected eve framework", "info", 200);
      add('Running "eve build"', "info", 260);
      add("   Compiling agent graph ...", "info", 800);
      add("   Registered 6 tools, 2 triggers, 1 memory store", "dim", 500);
      add(" ✓ Durable workflow bundle created", "success", 900);
      break;
    }
    case "python": {
      add("Detected Python 3.12", "info", 200);
      add("Installing required dependencies...", "info", 400);
      add(`Successfully installed fastapi-0.118.0 uvicorn-0.34.0`, "dim", 1500);
      add(" ✓ Serverless functions created", "success", 700);
      break;
    }
    default: {
      add(`Detected ${input.framework}`, "info", 200);
      add('Running "npm run build"', "info", 260);
      add("   Building for production ...", "info", 1200);
      add(` ✓ Built in ${compileSecs}s`, "success", 1600);
    }
  }

  for (const row of ROUTE_TABLES[input.framework] ?? []) {
    add(row, "dim", 25);
  }

  if (input.fail) {
    add("", "dim", 40);
    add("Failed to compile.", "error", 500);
    add("", "dim", 30);
    add("./app/dashboard/page.tsx:42:18", "error", 60);
    add("Type error: Property 'deployments' does not exist on type 'Project'.", "error", 60);
    add("", "dim", 30);
    add("  40 |   const project = useProject(params.slug);", "dim", 30);
    add("  41 |", "dim", 30);
    add("> 42 |   return project.deployments.map((d) => (", "error", 30);
    add("     |                  ^", "error", 30);
    add("  43 |     <DeploymentRow key={d.id} deployment={d} />", "dim", 30);
    add("", "dim", 30);
    add("Error: Command \"npm run build\" exited with 1", "error", 200);
    return lines;
  }

  add("", "dim", 40);
  add(`Build Completed in /vercel/output [${totalSecs}s]`, "success", 600);
  add("Deploying outputs...", "info", 500);
  add("", "dim", 30);
  add("Deployment completed", "success", 1200);
  add(`Uploading build cache [${cacheMb} MB]...`, "dim", 400);
  add(`Build cache uploaded: ${between(1.2, 4.8).toFixed(3)}s`, "dim", 900);

  return lines;
}

/** Converts raw lines into stamped LogLine records ending at `endTs`. */
export function materializeLogs(raw: RawLine[], endTs: number): LogLine[] {
  const total = raw.reduce((sum, l) => sum + l.delay, 0);
  let elapsed = 0;
  return raw.map((line, i) => {
    elapsed += line.delay;
    return {
      id: `log_${i}`,
      ts: endTs - total + elapsed,
      text: line.text,
      level: line.level,
    };
  });
}

export type { RawLine };
