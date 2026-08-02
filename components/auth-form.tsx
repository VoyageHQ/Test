"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Input, useToast } from "@/components/ui";
import { BitbucketIcon, GitHubIcon, GitLabIcon, Loader } from "@/components/icons";
import { isValidEmail } from "@/lib/utils";

const PROVIDERS = [
  { id: "github", label: "Continue with GitHub", icon: <GitHubIcon size={17} /> },
  { id: "gitlab", label: "Continue with GitLab", icon: <GitLabIcon size={17} /> },
  { id: "bitbucket", label: "Continue with Bitbucket", icon: <BitbucketIcon size={17} /> },
];

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const isLogin = mode === "login";

  const go = (provider: string) => {
    setPending(provider);
    // The replica has no real OAuth — the redirect stands in for the round trip.
    setTimeout(() => {
      toast({ message: `Signed in with ${provider}`, type: "success" });
      router.push("/dashboard");
    }, 900);
  };

  const submitEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    go("Email");
  };

  return (
    <div className="rounded-xl border border-gray-400 bg-background-100 p-7 shadow-large">
      <h1 className="text-center text-heading-1 text-gray-1000">
        {isLogin ? "Log in to Vercel" : "Create your account"}
      </h1>
      <p className="mt-2 text-center text-sm text-gray-900">
        {isLogin
          ? "Continue with your Git provider or email."
          : "Deploy your first project in under a minute."}
      </p>

      <div className="mt-7 flex flex-col gap-2.5">
        {PROVIDERS.map((p) => (
          <button
            key={p.id}
            onClick={() => go(p.label.replace("Continue with ", ""))}
            disabled={pending !== null}
            className="flex h-11 w-full items-center justify-center gap-2.5 rounded-md border border-gray-400 bg-background-100 text-sm font-medium text-gray-1000 transition-colors hover:bg-gray-100 disabled:opacity-60"
          >
            {pending === p.label.replace("Continue with ", "") ? (
              <Loader size={16} />
            ) : (
              p.icon
            )}
            {p.label}
          </button>
        ))}
      </div>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-gray-400" />
        <span className="text-xs text-gray-700">or</span>
        <span className="h-px flex-1 bg-gray-400" />
      </div>

      <form onSubmit={submitEmail} className="flex flex-col gap-3">
        <Input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
          inputSize="large"
          autoComplete="email"
        />
        <Button type="submit" size="large" fullWidth loading={pending === "Email"}>
          Continue with Email
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-900">
        {isLogin ? (
          <>
            Don&rsquo;t have an account?{" "}
            <Link href="/signup" className="text-gray-1000 underline underline-offset-4">
              Sign Up
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="text-gray-1000 underline underline-offset-4">
              Log In
            </Link>
          </>
        )}
      </p>

      {!isLogin && (
        <p className="mt-4 text-center text-xs leading-relaxed text-gray-700">
          By signing up you agree to our{" "}
          <Link href="/legal/terms" className="underline underline-offset-2">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/legal/privacy-policy" className="underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
      )}
    </div>
  );
}
