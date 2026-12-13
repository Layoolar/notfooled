"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { post } from "../lib/api";
import { useFeatures } from "../lib/features";
import { loadProgress, useProgress, type Progress } from "../lib/progress";

const STATUS: Record<string, { tone: "green" | "amber"; text: string }> = {
  confirmed: { tone: "green", text: "You're signed up. Your first reminder arrives the next morning." },
  unsubscribed: { tone: "green", text: "You're unsubscribed. We won't email you again." },
  invalid: { tone: "amber", text: "That link has expired or was already used. You can sign up again below." },
};

/** The message after following a link from one of our emails (?status=...). */
export function ReminderStatus() {
  const status = STATUS[useSearchParams().get("status") ?? ""];
  if (!status) return null;
  return (
    <p
      role="status"
      className={`rounded-2xl p-4 ring-1 ${status.tone === "green" ? "bg-emerald-50 text-emerald-900 ring-emerald-200" : "bg-amber-50 text-amber-900 ring-amber-200"}`}
    >
      {status.text}
    </p>
  );
}

/**
 * The unsubscribe link in our emails opens this page rather than unsubscribing straight away,
 * because email security scanners open every link in a message.
 */
export function UnsubscribeForm() {
  const token = useSearchParams().get("token") ?? "";
  if (!token)
    return (
      <p className="text-slate-700">
        This page needs the link from one of our emails. To sign up instead, go to{" "}
        <Link href="/reminders" className="font-medium text-indigo-700 underline">
          reminders
        </Link>
        .
      </p>
    );
  return (
    <form method="post" action="/api/unsubscribe" className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <input type="hidden" name="token" value={token} />
      <p className="text-slate-700">Press the button to stop all reminder and roundup emails.</p>
      <button type="submit" className="mt-4 w-full rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-800 sm:w-auto">
        Unsubscribe
      </button>
    </form>
  );
}

type Step = "email" | "code" | "done";

/** Save progress under an email address, or restore it, after checking a code sent to that address. */
export function Backup() {
  const { email: enabled } = useFeatures();
  const [progress, update] = useProgress();
  const [action, setAction] = useState<"save" | "restore">("save");
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  if (!enabled)
    return (
      <p className="rounded-2xl bg-white p-5 text-slate-700 ring-1 ring-slate-200">
        Backups aren&apos;t switched on for this site yet. Your progress is still saved on this device.
      </p>
    );
  if (!progress) return <p className="py-10 text-center text-slate-500">Loading…</p>;

  const played = progress.sessions.length + Object.keys(progress.daily.history).length;

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await post("/api/code", { email, purpose: "backup" });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setStep("code");
  }

  async function finish(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await post<{ progress?: Partial<Progress> }>("/api/backup", {
      email,
      code,
      action,
      progress: action === "save" ? { ...progress, current: null } : undefined,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      // A wrong code can be retried; anything else needs a new code.
      if (res.status !== 401) setStep("email");
      return;
    }
    if (action === "restore" && res.progress) {
      try {
        localStorage.setItem("phish-detect:v1", JSON.stringify(res.progress));
      } catch {
        return setError("This browser won't let us save data (private browsing?). Try a normal window.");
      }
      update(() => loadProgress());
      setDone("Your progress is back on this device.");
    } else {
      setDone("Saved. To get it back on another device, come to this page and choose Restore.");
    }
    setStep("done");
  }

  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="What do you want to do?" className="grid grid-cols-2 gap-2">
        {(["save", "restore"] as const).map((a) => (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={action === a}
            onClick={() => {
              setAction(a);
              setStep("email");
              setError(null);
              setDone(null);
            }}
            className={`rounded-xl px-4 py-3 font-semibold ring-1 ${action === a ? "bg-indigo-600 text-white ring-indigo-600" : "bg-white text-slate-700 ring-slate-300 hover:bg-slate-50"}`}
          >
            {a === "save" ? "Save this device" : "Restore to this device"}
          </button>
        ))}
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        {step === "done" ? (
          <div role="status" className="space-y-3">
            <p className="font-semibold text-emerald-800">✓ {done}</p>
            <Link href="/daily" className="inline-block rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-800">
              Go to today&apos;s challenge
            </Link>
          </div>
        ) : step === "email" ? (
          <form onSubmit={sendCode} className="space-y-3">
            <p className="text-slate-700">
              {action === "save"
                ? `This saves your streak, scores and settings (${played} ${played === 1 ? "game" : "games"} played on this device).`
                : "This replaces the progress on this device with the copy you saved."}{" "}
              We&apos;ll email you a 6-digit code. No password needed.
            </p>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Email address</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-base"
              />
            </label>
            <button type="submit" disabled={busy} className="w-full rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
              {busy ? "Sending…" : "Email me a code"}
            </button>
          </form>
        ) : (
          <form onSubmit={finish} className="space-y-3">
            <p className="text-slate-700">
              We sent a code to <strong>{email}</strong>. It works for 10 minutes. Check your spam folder if you don&apos;t see it.
            </p>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">6-digit code</span>
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-center text-2xl tracking-[0.4em]"
              />
            </label>
            <button type="submit" disabled={busy || code.length !== 6} className="w-full rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
              {busy ? "Checking…" : action === "save" ? "Save my progress" : "Restore my progress"}
            </button>
            <button type="button" onClick={() => setStep("email")} className="text-sm font-medium text-indigo-700 underline">
              Use a different email
            </button>
          </form>
        )}
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </section>

      <p className="text-sm text-slate-600">
        Good practice: we only ever ask for this code here, on our own site, right after you request it. Never read a code
        out to someone who calls or texts you, even if they say they&apos;re from us.
      </p>
    </div>
  );
}
