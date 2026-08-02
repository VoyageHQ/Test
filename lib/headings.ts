import { slugify } from "./utils";

export interface Heading {
  depth: number;
  text: string;
  id: string;
}

/**
 * Extracts the h2/h3 headings a table of contents needs. Lives outside the
 * Markdown component so server components can call it directly.
 */
export function extractHeadings(content: string): Heading[] {
  const out: Heading[] = [];
  let inCode = false;

  for (const line of content.split("\n")) {
    if (line.trimStart().startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;

    const match = /^(#{2,3})\s+(.*)$/.exec(line);
    if (match) {
      const text = match[2].trim();
      out.push({ depth: match[1].length, text, id: slugify(text) });
    }
  }

  return out;
}
