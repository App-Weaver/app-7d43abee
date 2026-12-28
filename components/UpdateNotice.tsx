"use client";

import { useEffect, useState } from "react";

const CLIENT_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? "";
const CHECK_INTERVAL_MS = 60_000;

export function UpdateNotice() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "development" || !CLIENT_VERSION) return;

    let active = true;

    async function checkVersion() {
      try {
        const res = await fetch("/api/version", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: string };
        if (active && data.version && data.version !== CLIENT_VERSION) {
          setUpdateAvailable(true);
        }
      } catch {
        // Stay silent when the version check fails.
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") {
        void checkVersion();
      }
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void checkVersion();
      }
    }, CHECK_INTERVAL_MS);

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  if (!updateAvailable || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-slide-up fixed bottom-4 left-4 z-50 flex items-center gap-3 rounded-2xl border border-stone-200 bg-white/95 px-4 py-2.5 text-sm shadow-lg backdrop-blur"
    >
      <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" aria-hidden />
      <span className="text-stone-800">An update is available.</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="btn-primary px-3 py-1 text-xs"
      >
        Refresh
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss update notice"
        className="rounded-lg p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-600"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
