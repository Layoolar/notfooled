"use client";

import { useState } from "react";

/** Opens the phone's share sheet, or copies the text and link where that isn't available. */
export function ShareButton({
  text,
  url,
  label = "Share",
  className,
}: {
  text: string;
  url?: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const full = url && !text.includes(url) ? `${text}\n${url}` : text;
    if (navigator.share) {
      try {
        await navigator.share(url && !text.includes(url) ? { text, url } : { text });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // they closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this and send it to a friend:", full);
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className={
        className ??
        "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50"
      }
    >
      <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {copied ? "Copied! Paste it to a friend" : label}
    </button>
  );
}
