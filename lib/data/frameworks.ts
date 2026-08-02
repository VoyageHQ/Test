import type { Framework } from "./types";

export interface FrameworkMeta {
  id: Framework;
  name: string;
  buildCommand: string;
  outputDirectory: string;
  installCommand: string;
  devCommand: string;
  color: string;
  /** Single-glyph mark used where Vercel shows the framework logo. */
  glyph: string;
}

export const FRAMEWORKS: Record<Framework, FrameworkMeta> = {
  nextjs: {
    id: "nextjs",
    name: "Next.js",
    buildCommand: "next build",
    outputDirectory: ".next",
    installCommand: "npm install",
    devCommand: "next dev",
    color: "#000000",
    glyph: "N",
  },
  react: {
    id: "react",
    name: "Create React App",
    buildCommand: "react-scripts build",
    outputDirectory: "build",
    installCommand: "npm install",
    devCommand: "react-scripts start",
    color: "#61DAFB",
    glyph: "R",
  },
  svelte: {
    id: "svelte",
    name: "SvelteKit",
    buildCommand: "vite build",
    outputDirectory: ".svelte-kit",
    installCommand: "npm install",
    devCommand: "vite dev",
    color: "#FF3E00",
    glyph: "S",
  },
  nuxt: {
    id: "nuxt",
    name: "Nuxt.js",
    buildCommand: "nuxt build",
    outputDirectory: ".output",
    installCommand: "npm install",
    devCommand: "nuxt dev",
    color: "#00DC82",
    glyph: "N",
  },
  vue: {
    id: "vue",
    name: "Vue",
    buildCommand: "vite build",
    outputDirectory: "dist",
    installCommand: "npm install",
    devCommand: "vite dev",
    color: "#42B883",
    glyph: "V",
  },
  astro: {
    id: "astro",
    name: "Astro",
    buildCommand: "astro build",
    outputDirectory: "dist",
    installCommand: "npm install",
    devCommand: "astro dev",
    color: "#FF5D01",
    glyph: "A",
  },
  remix: {
    id: "remix",
    name: "Remix",
    buildCommand: "remix vite:build",
    outputDirectory: "build/client",
    installCommand: "npm install",
    devCommand: "remix vite:dev",
    color: "#3992FF",
    glyph: "R",
  },
  angular: {
    id: "angular",
    name: "Angular",
    buildCommand: "ng build",
    outputDirectory: "dist",
    installCommand: "npm install",
    devCommand: "ng serve",
    color: "#DD0031",
    glyph: "A",
  },
  gatsby: {
    id: "gatsby",
    name: "Gatsby",
    buildCommand: "gatsby build",
    outputDirectory: "public",
    installCommand: "npm install",
    devCommand: "gatsby develop",
    color: "#663399",
    glyph: "G",
  },
  hono: {
    id: "hono",
    name: "Hono",
    buildCommand: "tsc",
    outputDirectory: "dist",
    installCommand: "npm install",
    devCommand: "tsx watch src/index.ts",
    color: "#E36002",
    glyph: "H",
  },
  express: {
    id: "express",
    name: "Express",
    buildCommand: "tsc",
    outputDirectory: "dist",
    installCommand: "npm install",
    devCommand: "node index.js",
    color: "#828282",
    glyph: "E",
  },
  python: {
    id: "python",
    name: "Python",
    buildCommand: "pip install -r requirements.txt",
    outputDirectory: "public",
    installCommand: "pip install -r requirements.txt",
    devCommand: "uvicorn main:app --reload",
    color: "#3776AB",
    glyph: "P",
  },
  eve: {
    id: "eve",
    name: "eve",
    buildCommand: "eve build",
    outputDirectory: ".eve",
    installCommand: "npm install",
    devCommand: "eve dev",
    color: "#7928CA",
    glyph: "E",
  },
  other: {
    id: "other",
    name: "Other",
    buildCommand: "npm run build",
    outputDirectory: "public",
    installCommand: "npm install",
    devCommand: "npm run dev",
    color: "#666666",
    glyph: "?",
  },
};

export const FRAMEWORK_LIST = Object.values(FRAMEWORKS);

export const REGION_NAMES: Record<string, string> = {
  iad1: "Washington, D.C., USA (East)",
  sfo1: "San Francisco, USA (West)",
  cdg1: "Paris, France",
  fra1: "Frankfurt, Germany",
  hnd1: "Tokyo, Japan",
  syd1: "Sydney, Australia",
  gru1: "São Paulo, Brazil",
  sin1: "Singapore",
  cle1: "Cleveland, USA (East)",
  arn1: "Stockholm, Sweden",
};

export const REGION_FLAGS: Record<string, string> = {
  iad1: "🇺🇸",
  sfo1: "🇺🇸",
  cdg1: "🇫🇷",
  fra1: "🇩🇪",
  hnd1: "🇯🇵",
  syd1: "🇦🇺",
  gru1: "🇧🇷",
  sin1: "🇸🇬",
  cle1: "🇺🇸",
  arn1: "🇸🇪",
};
