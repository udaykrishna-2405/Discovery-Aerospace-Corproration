"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";

// Essential cookies only, so this is a notice, not a consent choice. The acknowledgement is
// kept in localStorage (not a cookie).
const KEY = "cookie-notice-ok";
const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

export function CookieNotice({ text }: { text: string }) {
  const acknowledged = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) === "1", () => true);
  if (acknowledged) return null;

  return (
    <div role="region" aria-label="Cookie notice" className="fixed inset-x-4 bottom-4 z-30 flex max-w-xl flex-wrap items-center gap-4 border border-white/15 bg-night p-5 text-sm text-white sm:left-auto">
      <p className="flex-1 basis-64">
        {text}{" "}
        <Link href="/privacy" className="underline underline-offset-4">
          Privacy policy
        </Link>
      </p>
      <button
        type="button"
        className="label border-2 border-white px-5 py-3 hover:bg-white hover:text-ink"
        onClick={() => {
          localStorage.setItem(KEY, "1");
          window.dispatchEvent(new StorageEvent("storage"));
        }}
      >
        OK
      </button>
    </div>
  );
}
