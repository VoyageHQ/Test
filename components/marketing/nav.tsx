"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { PRODUCTS_MENU, RESOURCES_MENU, type NavColumn } from "@/lib/data/site";
import { cn } from "@/lib/utils";
import { ArrowRight, ChevronDown, Cross, Menu as MenuIcon, VercelLogo } from "@/components/icons";
import { Badge, Button } from "@/components/ui";
import { ThemeToggle } from "@/components/theme";

const TOP_LEVEL = [
  { id: "products", label: "Products", menu: PRODUCTS_MENU },
  { id: "resources", label: "Resources", menu: RESOURCES_MENU },
  { id: "enterprise", label: "Enterprise", href: "/enterprise" },
  { id: "pricing", label: "Pricing", href: "/pricing" },
] as const;

export function MarketingNav() {
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 120);
  };
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  const activeMenu = TOP_LEVEL.find((t) => t.id === open && "menu" in t);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b transition-colors duration-200",
        scrolled || open
          ? "border-gray-400 bg-background-100/85 backdrop-blur-xl"
          : "border-transparent bg-background-100"
      )}
      onMouseLeave={scheduleClose}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-gray-1000" aria-label="Vercel home">
          <VercelLogo size={20} />
          <span className="text-[15px] font-semibold tracking-[-0.02em]">Vercel</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden flex-1 items-center gap-1 lg:flex">
          {TOP_LEVEL.map((item) =>
            "menu" in item ? (
              <button
                key={item.id}
                onMouseEnter={() => {
                  cancelClose();
                  setOpen(item.id);
                }}
                onClick={() => setOpen(open === item.id ? null : item.id)}
                className={cn(
                  "flex items-center gap-1 rounded-md px-3 py-2 text-sm transition-colors",
                  open === item.id ? "text-gray-1000" : "text-gray-900 hover:text-gray-1000"
                )}
                aria-expanded={open === item.id}
              >
                {item.label}
                <ChevronDown
                  size={13}
                  className={cn("transition-transform duration-200", open === item.id && "rotate-180")}
                />
              </button>
            ) : (
              <Link
                key={item.id}
                href={item.href}
                onMouseEnter={() => {
                  cancelClose();
                  setOpen(null);
                }}
                className={cn(
                  "rounded-md px-3 py-2 text-sm transition-colors",
                  pathname.startsWith(item.href) ? "text-gray-1000" : "text-gray-900 hover:text-gray-1000"
                )}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle compact />
            <Button href="/contact" variant="tertiary" size="small">
              Get a Demo
            </Button>
            <Button href="/login" variant="secondary" size="small">
              Log In
            </Button>
          </div>
          <Button href="/signup" variant="primary" size="small">
            Sign Up
          </Button>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-md text-gray-900 lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <Cross size={18} /> : <MenuIcon size={18} />}
          </button>
        </div>
      </div>

      {/* Mega menu */}
      {activeMenu && "menu" in activeMenu && (
        <div
          className="absolute inset-x-0 top-16 hidden border-b border-gray-400 bg-background-100 shadow-large lg:block"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div className="mx-auto max-w-[1400px] px-6 py-8">
            <MegaMenu columns={activeMenu.menu} />
          </div>
        </div>
      )}

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-gray-400 bg-background-100 px-4 py-6 lg:hidden">
          {[...PRODUCTS_MENU, ...RESOURCES_MENU].map((col) => (
            <div key={col.heading} className="mb-6">
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-700">
                {col.heading}
              </p>
              <div className="flex flex-col">
                {col.links.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="flex items-center justify-between border-b border-gray-300 py-2.5 text-sm text-gray-1000"
                  >
                    {link.label}
                    {link.badge && <Badge variant="blue-subtle">{link.badge}</Badge>}
                  </Link>
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-col gap-3 pt-2">
            <Button href="/enterprise" variant="secondary" fullWidth>
              Enterprise
            </Button>
            <Button href="/pricing" variant="secondary" fullWidth>
              Pricing
            </Button>
            <Button href="/login" variant="secondary" fullWidth>
              Log In
            </Button>
            <div className="flex justify-center pt-2">
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function MegaMenu({ columns }: { columns: NavColumn[] }) {
  const detailed = columns.some((c) => c.links.some((l) => l.description));

  return (
    <div className={cn("grid gap-8", detailed ? "grid-cols-3" : "grid-cols-4")}>
      {columns.map((col) => (
        <div key={col.heading}>
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-700">
            {col.heading}
          </p>
          <div className="flex flex-col gap-0.5">
            {col.links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                className="group flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-gray-100"
              >
                {link.icon && <MenuGlyph name={link.icon} />}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-1000">{link.label}</span>
                    {link.badge && (
                      <Badge variant={link.badge === "New" ? "blue-subtle" : "amber-subtle"}>
                        {link.badge}
                      </Badge>
                    )}
                  </div>
                  {link.description && (
                    <p className="mt-0.5 truncate text-xs text-gray-900">{link.description}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      ))}

      {!detailed && (
        <div className="rounded-xl border border-gray-400 bg-background-200 p-5">
          <p className="text-sm font-medium text-gray-1000">Ship your first agent</p>
          <p className="mt-1.5 text-xs leading-relaxed text-gray-900">
            Clone a template, connect your repo, and get a production URL in under a minute.
          </p>
          <Link
            href="/templates"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-blue-900 hover:underline"
          >
            Browse templates <ArrowRight size={12} />
          </Link>
        </div>
      )}
    </div>
  );
}

/** Small monochrome marks stand in for Vercel's per-product icons. */
function MenuGlyph({ name }: { name: string }) {
  return (
    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-gray-400 bg-background-200 text-gray-1000">
      <GlyphShape name={name} />
    </span>
  );
}

function GlyphShape({ name }: { name: string }) {
  const common = { width: 14, height: 14, viewBox: "0 0 16 16", fill: "none" as const };
  switch (name) {
    case "gateway":
      return (
        <svg {...common}>
          <path d="M2 8h12M5 4l-3 4 3 4M11 4l3 4-3 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "eve":
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="8" cy="8" r="1.75" fill="currentColor" />
        </svg>
      );
    case "sandbox":
      return (
        <svg {...common}>
          <rect x="2.5" y="2.5" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.5 2" />
        </svg>
      );
    case "fluid":
      return (
        <svg {...common}>
          <path d="M2 10c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 3 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M2 6c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 3 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
        </svg>
      );
    case "cdn":
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="5.75" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2.25 8h11.5M8 2.25c1.6 1.7 2.4 3.7 2.4 5.75S9.6 12.05 8 13.75c-1.6-1.7-2.4-3.7-2.4-5.75S6.4 3.95 8 2.25z" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case "preview":
      return (
        <svg {...common}>
          <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M1.75 6h12.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "container":
      return (
        <svg {...common}>
          <rect x="2" y="5" width="12" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <path d="M5 5V3.5h6V5M5.5 8v2M8 8v2M10.5 8v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "v0":
      return (
        <svg {...common}>
          <path d="M2 5l3 6 3-6M10 5.5a2.5 2.5 0 010 5 2.5 2.5 0 010-5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "cli":
      return (
        <svg {...common}>
          <path d="M3 5l3 3-3 3M8 11h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "rolling":
      return (
        <svg {...common}>
          <circle cx="4.5" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="11.5" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
          <path d="M6.5 8h3" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "obs":
      return (
        <svg {...common}>
          <path d="M2 11l3-4 3 2.5L14 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "workflow":
      return (
        <svg {...common}>
          <rect x="2" y="2.5" width="4.5" height="3.5" rx="1" stroke="currentColor" strokeWidth="1.4" />
          <rect x="9.5" y="10" width="4.5" height="3.5" rx="1" stroke="currentColor" strokeWidth="1.4" />
          <path d="M4.25 6v4a1.75 1.75 0 001.75 1.75h3.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="3" y="3" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
  }
}
