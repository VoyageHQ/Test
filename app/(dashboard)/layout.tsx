"use client";

import { useStoreSafe } from "@/lib/store";
import { DashboardShell, DashboardSkeleton } from "@/components/dashboard/shell";
import { CommandMenu } from "@/components/dashboard/command-menu";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const store = useStoreSafe();

  // The store seeds after mount so server and client markup match. Gating the
  // subtree here means every dashboard page can rely on a hydrated store.
  if (!store) return <DashboardSkeleton />;

  return (
    <>
      <DashboardShell>{children}</DashboardShell>
      <CommandMenu />
    </>
  );
}
