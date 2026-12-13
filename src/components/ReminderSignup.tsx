"use client";

import Link from "next/link";
import { useState } from "react";
import { post } from "../lib/api";
import { useFeatures } from "../lib/features";

/** Sign up for the daily reminder and/or weekly roundup. Hidden when the site has no email set up. */
export function ReminderSignup({
  title = "Get a reminder each morning",
  blurb = "One short email a day with the new challenge. No spam, and you can stop any time.",
  compact = false,
}: {
  title?: string;
  blurb?: string;
  compact?: boolean;
}) {
  const { reminders } = useFeatures();
  const [email, setEmail] = useState("");
  const [daily, setDaily] = useState(true);
  const [weekly, setWeekly] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!reminders) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await post<{ message: string }>("/api/subscribe", { email, daily, weekly });
    setBusy(false);
    setMsg(res.ok ? { ok: true, text: res.message } : { ok: false, text: res.error });
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 className="font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{blurb}</p>
      {msg?.ok ? (
        <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900 ring-1 ring-emerald-200">
          {msg.text}
        </p>
      ) : (
        <form onSubmit={submit} className="mt-3 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="reminder-email">
              Email address
            </label>
            <input
              id="reminder-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-base"
            />
            <button
              type="submit"
              disabled={busy || (!daily && !weekly)}
              className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {busy ? "Sending…" : "Remind me"}
            </button>
          </div>
          {!compact && (
            <fieldset className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700">
              <legend className="sr-only">What to send</legend>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={daily} onChange={(e) => setDaily(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
                Daily challenge reminder
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={weekly} onChange={(e) => setWeekly(e.target.checked)} className="h-4 w-4 accent-indigo-600" />
                Weekly roundup (Sundays)
              </label>
            </fieldset>
          )}
          {msg && !msg.ok && (
            <p role="alert" className="text-sm text-red-700">
              {msg.text}
            </p>
          )}
          <p className="text-xs text-slate-500">
            We&apos;ll email you once to confirm. We never share your address.{" "}
            <Link href="/privacy" className="underline">
              Privacy
            </Link>
          </p>
        </form>
      )}
    </section>
  );
}
