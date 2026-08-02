import Link from "next/link";
import { VercelLogo } from "@/components/icons";
import { ThemeToggle } from "@/components/theme";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="pointer-events-none absolute inset-0 grid-bg" aria-hidden />

      <Link
        href="/"
        className="relative mb-10 flex items-center gap-2 text-gray-1000"
        aria-label="Vercel home"
      >
        <VercelLogo size={26} />
      </Link>

      <div className="relative w-full max-w-[380px]">{children}</div>

      <div className="relative mt-10 flex items-center gap-4 text-xs text-gray-700">
        <Link href="/legal/terms" className="hover:text-gray-1000">
          Terms
        </Link>
        <Link href="/legal/privacy-policy" className="hover:text-gray-1000">
          Privacy
        </Link>
        <Link href="/help" className="hover:text-gray-1000">
          Help
        </Link>
        <ThemeToggle />
      </div>
    </div>
  );
}
