"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import { safeNext } from "@/lib/safe-next";

type Mode = "sign-in" | "sign-up";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
    </svg>
  );
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"email" | "google" | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy("email");
    try {
      const res =
        mode === "sign-up"
          ? await authClient.signUp.email({ email, password, name: name.trim() || email.split("@")[0] })
          : await authClient.signIn.email({ email, password });
      if (res.error) {
        setError(res.error.message || "Something went wrong. Please try again.");
        setBusy(null);
        return;
      }
      router.replace(next);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setBusy(null);
    }
  }

  async function onGoogle() {
    setError(null);
    setBusy("google");
    try {
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: new URL(next, window.location.origin).toString(),
      });
      if (res?.error) {
        setError(res.error.message || "Google sign-in failed.");
        setBusy(null);
      }
    } catch {
      setError("Google sign-in failed.");
      setBusy(null);
    }
  }

  const isSignUp = mode === "sign-up";
  const altHref = `${isSignUp ? "/auth/sign-in" : "/auth/sign-up"}${next !== "/lists" ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className="card w-full max-w-sm p-6">
      <h1 className="text-xl font-semibold">{isSignUp ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-1 text-sm text-stone-500">
        {isSignUp ? "Start making shopping lists in seconds." : "Sign in to see your shopping lists."}
      </p>

      <button type="button" onClick={onGoogle} disabled={busy !== null} className="btn-secondary mt-6 w-full">
        <GoogleIcon />
        {busy === "google" ? "Redirecting…" : "Continue with Google"}
      </button>

      <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-stone-400">
        <span className="h-px flex-1 bg-stone-200" />
        or
        <span className="h-px flex-1 bg-stone-200" />
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        {isSignUp && (
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Name</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
          </label>
        )}
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Email</span>
          <input
            className="input"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Password</span>
          <input
            className="input"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isSignUp ? "new-password" : "current-password"}
          />
        </label>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy !== null} className="btn-primary w-full">
          {busy === "email" ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-stone-500">
        {isSignUp ? "Already have an account? " : "New to Basket? "}
        <Link href={altHref} className="font-medium text-brand-700 hover:underline">
          {isSignUp ? "Sign in" : "Create one"}
        </Link>
      </p>
    </div>
  );
}
