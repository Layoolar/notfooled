"use client";

import { useState } from "react";

/** A block of text with a copy button: embed codes, newsletter blurbs. */
export function CopyBox({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative">
      <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-slate-900 p-4 pr-24 text-sm text-slate-100">
        {text}
      </pre>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            window.prompt("Copy this:", text);
          }
        }}
        className="absolute right-2 top-2 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/20"
      >
        {copied ? "Copied" : label}
      </button>
    </div>
  );
}
