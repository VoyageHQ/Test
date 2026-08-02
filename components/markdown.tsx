"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { cn, slugify } from "@/lib/utils";
import { CopyButton } from "./ui";

/**
 * A deliberately small Markdown subset renderer — enough for the docs,
 * changelog, and blog surfaces without pulling in a parser dependency.
 * Supports: headings, paragraphs, lists, ordered lists, fenced code,
 * blockquotes, tables, horizontal rules, images-as-callouts, and the
 * inline set (bold, italic, code, links).
 */
export function Markdown({ content, className }: { content: string; className?: string }) {
  return (
    <div className={cn("markdown", className)}>
      {parseBlocks(content).map((block, i) => (
        <Fragment key={i}>{block}</Fragment>
      ))}
    </div>
  );
}

function parseBlocks(src: string): ReactNode[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const out: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code
    if (line.trimStart().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) {
        body.push(lines[i]);
        i++;
      }
      i++;
      out.push(<CodeBlock key={out.length} lang={lang} code={body.join("\n")} />);
      continue;
    }

    // Headings
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      const depth = heading[1].length;
      const text = heading[2].trim();
      const id = slugify(text);
      const sizes: Record<number, string> = {
        1: "text-display-3 mt-0 mb-5",
        2: "text-heading-1 mt-12 mb-4 scroll-mt-24",
        3: "text-heading-2 mt-8 mb-3 scroll-mt-24",
        4: "text-base font-semibold mt-6 mb-2 scroll-mt-24",
      };
      const Tag = `h${depth}` as "h1" | "h2" | "h3" | "h4";
      out.push(
        <Tag key={out.length} id={id} className={cn("text-gray-1000", sizes[depth])}>
          {inline(text)}
        </Tag>
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (/^\s*---\s*$/.test(line)) {
      out.push(<hr key={out.length} className="my-10 border-gray-400" />);
      i++;
      continue;
    }

    // Blockquote / callout
    if (line.startsWith("> ")) {
      const body: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        body.push(lines[i].slice(2));
        i++;
      }
      out.push(
        <blockquote
          key={out.length}
          className="my-6 rounded-lg border border-blue-400 bg-blue-100 px-4 py-3 text-sm leading-relaxed text-blue-900"
        >
          {inline(body.join(" "))}
        </blockquote>
      );
      continue;
    }

    // Table
    if (line.includes("|") && lines[i + 1]?.includes("---")) {
      const header = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|")) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      out.push(
        <div key={out.length} className="my-6 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                {header.map((h, hi) => (
                  <th
                    key={hi}
                    className="border-b border-gray-400 py-2.5 pr-4 text-left font-medium text-gray-1000"
                  >
                    {inline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci} className="border-b border-gray-300 py-2.5 pr-4 text-gray-900">
                      {inline(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i++;
      }
      out.push(
        <ul key={out.length} className="my-4 flex list-disc flex-col gap-2 pl-5 marker:text-gray-600">
          {items.map((it, ii) => (
            <li key={ii} className="text-[15px] leading-relaxed text-gray-900">
              {inline(it)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i++;
      }
      out.push(
        <ol key={out.length} className="my-4 flex list-decimal flex-col gap-2 pl-5 marker:text-gray-600">
          {items.map((it, ii) => (
            <li key={ii} className="text-[15px] leading-relaxed text-gray-900">
              {inline(it)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Blank
    if (!line.trim()) {
      i++;
      continue;
    }

    // Paragraph
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*[-*]\s|\s*\d+\.\s|>\s|```)/.test(lines[i])) {
      para.push(lines[i]);
      i++;
    }
    out.push(
      <p key={out.length} className="my-4 text-[15px] leading-[1.75] text-gray-900">
        {inline(para.join(" "))}
      </p>
    );
  }

  return out;
}

function splitRow(row: string): string[] {
  return row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());
}

/** Inline formatting: `code`, **bold**, *italic*, [text](href). */
function inline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)|(\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];

    if (token.startsWith("`")) {
      nodes.push(
        <code
          key={key++}
          className="rounded border border-gray-400 bg-background-200 px-1.5 py-0.5 font-mono text-[0.85em] text-gray-1000"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**")) {
      nodes.push(
        <strong key={key++} className="font-semibold text-gray-1000">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*")) {
      nodes.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else {
      const linkMatch = /\[([^\]]+)\]\(([^)]+)\)/.exec(token)!;
      const [, label, href] = linkMatch;
      const external = href.startsWith("http");
      nodes.push(
        external ? (
          <a
            key={key++}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-blue-900 underline decoration-blue-900/30 underline-offset-2 hover:decoration-blue-900"
          >
            {label}
          </a>
        ) : (
          <Link
            key={key++}
            href={href}
            className="text-blue-900 underline decoration-blue-900/30 underline-offset-2 hover:decoration-blue-900"
          >
            {label}
          </Link>
        )
      );
    }
    last = match.index + token.length;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  return (
    <div className="group relative my-6 overflow-hidden rounded-lg border border-gray-400 bg-background-200">
      <div className="flex items-center justify-between border-b border-gray-400 px-4 py-2">
        <span className="font-mono text-xs text-gray-700">{lang || "text"}</span>
        <CopyButton value={code} />
      </div>
      <pre className="overflow-x-auto px-4 py-3.5">
        <code className="font-mono text-[13px] leading-relaxed text-gray-1000">
          {highlight(code, lang)}
        </code>
      </pre>
    </div>
  );
}

/** Coarse token highlighting — keywords, strings, comments, numbers. */
function highlight(code: string, lang: string): ReactNode {
  if (lang === "bash" || lang === "sh" || lang === "shell") {
    return code.split("\n").map((line, i) => (
      <div key={i}>
        {line.startsWith("#") ? (
          <span className="text-gray-700">{line}</span>
        ) : (
          <>
            {line.startsWith("$") && <span className="text-gray-600">$ </span>}
            <span>{line.startsWith("$") ? line.slice(1).trimStart() : line}</span>
          </>
        )}
      </div>
    ));
  }

  const KEYWORDS =
    /\b(import|from|export|default|const|let|var|function|return|async|await|if|else|for|while|new|class|extends|type|interface|as|of|in|try|catch|finally|throw|switch|case|break|continue|def|None|True|False)\b/g;

  return code.split("\n").map((line, i) => {
    if (/^\s*(\/\/|#)/.test(line)) {
      return (
        <div key={i}>
          <span className="text-gray-700">{line}</span>
        </div>
      );
    }

    const parts: ReactNode[] = [];
    // Strings first so keywords inside them are not recoloured.
    const stringPattern = /(["'`])(?:(?!\1)[^\\]|\\.)*\1/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;

    while ((m = stringPattern.exec(line)) !== null) {
      if (m.index > last) parts.push(keywordize(line.slice(last, m.index), KEYWORDS, k++));
      parts.push(
        <span key={`s${k++}`} className="text-green-900">
          {m[0]}
        </span>
      );
      last = m.index + m[0].length;
    }
    if (last < line.length) parts.push(keywordize(line.slice(last), KEYWORDS, k++));

    return <div key={i}>{parts.length ? parts : line}</div>;
  });
}

function keywordize(text: string, pattern: RegExp, key: number): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  const re = new RegExp(pattern.source, "g");

  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(
      <span key={`k${key}-${k++}`} className="text-purple-900">
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment key={`f${key}`}>{parts}</Fragment>;
}
