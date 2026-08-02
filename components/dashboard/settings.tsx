"use client";

import { Card } from "@/components/ui";
import { cn } from "@/lib/utils";

/** Vercel's settings card: title, body, then a bordered footer with the action. */
export function SettingsSection({
  title,
  description,
  children,
  footer,
  footerNote,
  danger,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  footerNote?: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <Card className={cn(danger && "border-red-400")}>
      <div className="px-6 pb-5 pt-6">
        <h2 className="text-heading-2 text-gray-1000">{title}</h2>
        {description && (
          <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-gray-900">{description}</p>
        )}
        {children && <div className="mt-5">{children}</div>}
      </div>

      {(footer || footerNote) && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-4 border-t px-6 py-3.5",
            danger ? "border-red-400 bg-red-100" : "border-gray-400 bg-background-200"
          )}
        >
          <div className={cn("text-[13px]", danger ? "text-red-900" : "text-gray-900")}>
            {footerNote}
          </div>
          {footer}
        </div>
      )}
    </Card>
  );
}

export function SettingsRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-300 py-4 last:border-0">
      <div className="min-w-0 max-w-xl">
        <p className="text-sm font-medium text-gray-1000">{label}</p>
        {description && (
          <p className="mt-1 text-[13px] leading-relaxed text-gray-900">{description}</p>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
