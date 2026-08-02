import Link from "next/link";
import { FOOTER_COLUMNS } from "@/lib/data/site";
import { VercelLogo } from "@/components/icons";
import { ThemeToggle } from "@/components/theme";

const SOCIAL = [
  { label: "GitHub", href: "https://github.com/vercel", path: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" },
  { label: "X", href: "https://x.com/vercel", path: "M9.52 6.78L15.48 0h-1.41L8.89 5.89 4.76 0H0l6.25 8.9L0 16h1.41l5.46-6.22L11.24 16H16L9.52 6.78zm-1.93 2.2l-.63-.89L1.92 1.04h2.17l4.06 5.7.63.89 5.28 7.4h-2.17L7.59 8.98z" },
  { label: "LinkedIn", href: "https://linkedin.com/company/vercel", path: "M13.6 0H2.4A2.4 2.4 0 000 2.4v11.2A2.4 2.4 0 002.4 16h11.2a2.4 2.4 0 002.4-2.4V2.4A2.4 2.4 0 0013.6 0zM5 13.4H2.8V6.2H5v7.2zM3.9 5.2a1.3 1.3 0 110-2.6 1.3 1.3 0 010 2.6zm9.5 8.2h-2.2V9.6c0-.9-.02-2.06-1.26-2.06-1.26 0-1.45.98-1.45 2v3.86H6.3V6.2h2.1v.98h.03c.3-.55 1-1.14 2.07-1.14 2.22 0 2.63 1.46 2.63 3.36v4z" },
  { label: "YouTube", href: "https://youtube.com/@VercelHQ", path: "M15.67 4.16a2.01 2.01 0 00-1.41-1.42C13.01 2.4 8 2.4 8 2.4s-5.01 0-6.26.34A2.01 2.01 0 00.33 4.16C0 5.42 0 8 0 8s0 2.59.33 3.84c.18.69.72 1.24 1.41 1.42C2.99 13.6 8 13.6 8 13.6s5.01 0 6.26-.34a2.01 2.01 0 001.41-1.42C16 10.59 16 8 16 8s0-2.58-.33-3.84zM6.4 10.4V5.6L10.56 8 6.4 10.4z" },
  { label: "Instagram", href: "https://instagram.com/vercel", path: "M8 1.44c2.14 0 2.39.01 3.23.05.78.03 1.2.16 1.49.27.37.15.64.32.92.6.28.28.45.55.6.92.11.28.24.71.27 1.49.04.84.05 1.09.05 3.23s-.01 2.39-.05 3.23c-.03.78-.16 1.2-.27 1.49-.15.37-.32.64-.6.92-.28.28-.55.45-.92.6-.28.11-.71.24-1.49.27-.84.04-1.09.05-3.23.05s-2.39-.01-3.23-.05c-.78-.03-1.2-.16-1.49-.27a2.48 2.48 0 01-.92-.6 2.48 2.48 0 01-.6-.92c-.11-.28-.24-.71-.27-1.49C1.45 10.39 1.44 10.14 1.44 8s.01-2.39.05-3.23c.03-.78.16-1.2.27-1.49.15-.37.32-.64.6-.92.28-.28.55-.45.92-.6.28-.11.71-.24 1.49-.27C5.61 1.45 5.86 1.44 8 1.44zM8 0C5.83 0 5.55.01 4.7.05c-.85.04-1.43.17-1.94.37-.53.2-.97.48-1.42.92-.44.45-.72.89-.92 1.42-.2.51-.33 1.09-.37 1.94C.01 5.55 0 5.83 0 8s.01 2.45.05 3.3c.04.85.17 1.43.37 1.94.2.53.48.97.92 1.42.45.44.89.72 1.42.92.51.2 1.09.33 1.94.37.85.04 1.13.05 3.3.05s2.45-.01 3.3-.05c.85-.04 1.43-.17 1.94-.37.53-.2.97-.48 1.42-.92.44-.45.72-.89.92-1.42.2-.51.33-1.09.37-1.94.04-.85.05-1.13.05-3.3s-.01-2.45-.05-3.3c-.04-.85-.17-1.43-.37-1.94-.2-.53-.48-.97-.92-1.42-.45-.44-.89-.72-1.42-.92-.51-.2-1.09-.33-1.94-.37C10.45.01 10.17 0 8 0zm0 3.89a4.11 4.11 0 100 8.22 4.11 4.11 0 000-8.22zm0 6.78a2.67 2.67 0 110-5.34 2.67 2.67 0 010 5.34zm5.23-6.94a.96.96 0 11-1.92 0 .96.96 0 011.92 0z" },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-gray-400 bg-background-200">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading}>
              <h3 className="mb-3 text-sm font-medium text-gray-1000">{col.heading}</h3>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      className="text-[13px] text-gray-900 transition-colors hover:text-gray-1000"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-gray-400 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-gray-1000" aria-label="Vercel home">
              <VercelLogo size={20} />
            </Link>
            <span className="text-[13px] text-gray-900">
              © {new Date().getFullYear()} Vercel Inc. All rights reserved.
            </span>
          </div>

          <div className="flex items-center gap-5">
            <Link
              href="/status"
              className="flex items-center gap-2 text-[13px] text-gray-900 transition-colors hover:text-gray-1000"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-700 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-700" />
              </span>
              All systems normal
            </Link>

            <div className="flex items-center gap-3">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="text-gray-700 transition-colors hover:text-gray-1000"
                >
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                    <path d={s.path} />
                  </svg>
                </a>
              ))}
            </div>

            <ThemeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
