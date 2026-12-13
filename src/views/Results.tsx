"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useProgress } from "../lib/progress";
import { isCorrect } from "../lib/session";
import { categoryLabel, flagTip } from "../lib/labels";
import { signsFor } from "../lib/scenarios";
import type { Answer, Scenario } from "../types";
import { ShareButton } from "../components/ShareButton";
import { ReminderSignup } from "../components/ReminderSignup";
import { absoluteUrl } from "../site";

function headline(correct: number, total: number) {
  const r = correct / total;
  if (r === 1) return "Perfect. Scammers would struggle with you.";
  if (r >= 0.8) return "Great eye. Just a few things to sharpen.";
  if (r >= 0.5) return "Good start. A few tricks got past you.";
  return "Scammers are good at this. That's why practice matters.";
}

export function Results({ scenarios }: { scenarios: Scenario[] }) {
  const byId = useMemo(() => new Map(scenarios.map((s) => [s.id, s])), [scenarios]);
  const [progress] = useProgress(new Set(byId.keys()));

  if (!progress) return <p className="py-20 text-center text-slate-500">Loading…</p>;
  const session = progress.lastFinished;
  if (!session) {
    return (
      <div className="space-y-4 py-16 text-center">
        <p className="text-lg text-slate-700">No results yet. Finish a practice to see how you did.</p>
        <Link href="/practice?new=1" className="inline-block rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white">
          Start practicing
        </Link>
      </div>
    );
  }

  const rows = session.ids
    .map((id) => ({ s: byId.get(id), a: session.answers[id] }))
    .filter((r): r is { s: Scenario; a: Answer } => !!r.s && !!r.a);
  const total = rows.length;
  const correct = rows.filter((r) => isCorrect(r.s, r.a)).length;

  // Which tricks got past them: red flag types in scams they didn't call a scam, plus flags they
  // didn't find in the find step.
  const missed = new Map<string, number>();
  const bump = (t: string) => missed.set(t, (missed.get(t) ?? 0) + 1);
  for (const r of rows.filter((r) => r.s.is_scam)) {
    const found = session.found?.[r.s.id];
    if (r.a !== "scam") new Set(r.s.red_flags.map((f) => f.type)).forEach(bump);
    else if (found) signsFor(r.s).filter((x) => x.match && !found.includes(x.n)).forEach((x) => bump(x.type));
  }
  const topMissed = [...missed.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const falseAlarms = rows.filter((r) => !r.s.is_scam && r.a === "scam").length;

  // Signs found by tapping, across messages where the find step was done.
  let foundSigns = 0;
  let findableSigns = 0;
  for (const r of rows) {
    const found = session.found?.[r.s.id];
    if (!found) continue;
    const findable = signsFor(r.s).filter((x) => x.match);
    findableSigns += findable.length;
    foundSigns += findable.filter((x) => found.includes(x.n)).length;
  }

  const byCategory = new Map<string, { correct: number; total: number }>();
  for (const r of rows) {
    const c = byCategory.get(r.s.category) ?? { correct: 0, total: 0 };
    byCategory.set(r.s.category, { correct: c.correct + (isCorrect(r.s, r.a) ? 1 : 0), total: c.total + 1 });
  }
  const categories = [...byCategory.entries()].sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total);

  return (
    <div className="space-y-5 pt-2">
      <section className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
        <h1 className="text-sm font-medium uppercase tracking-wide text-slate-500">Your score</h1>
        <p className="mt-1 text-5xl font-bold text-slate-900">
          {correct}
          <span className="text-2xl text-slate-400">/{total}</span>
        </p>
        <p className="mt-2 text-lg text-slate-700">{headline(correct, total)}</p>
        {findableSigns > 0 && (
          <p className="mt-2 text-sm text-slate-500">
            You found {foundSigns} of {findableSigns} signs by tapping.
          </p>
        )}
        <div className="mt-4 flex justify-center">
          <ShareButton
            text={`I scored ${correct}/${total} spotting scam texts and emails. Can you beat me?`}
            url={absoluteUrl("/")}
            label="Challenge a friend"
          />
        </div>
      </section>

      {topMissed.length > 0 && (
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="font-semibold text-slate-900">Tricks to watch for</h2>
          <p className="mt-1 text-sm text-slate-500">These got past you this time.</p>
          <ul className="mt-3 space-y-3">
            {topMissed.map(([type]) => {
              const t = flagTip(type);
              return (
                <li key={type} className="rounded-xl bg-red-50 p-3">
                  <p className="font-semibold text-red-900">{t.name}</p>
                  <p className="text-sm text-red-800">{t.tip}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {falseAlarms > 0 && (
        <section className="rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200">
          <p className="font-semibold text-amber-900">
            You marked {falseAlarms} real {falseAlarms === 1 ? "message" : "messages"} as a scam
          </p>
          <p className="mt-1 text-sm text-amber-800">
            Being careful is good, but the goal is telling them apart. Real messages use your name, match something you
            actually did, come from the official address, and don&apos;t rush you or ask for your details.
          </p>
        </section>
      )}

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold text-slate-900">By type of message</h2>
        <ul className="mt-3 space-y-2.5">
          {categories.map(([cat, c]) => (
            <li key={cat}>
              <div className="flex justify-between text-sm">
                <span className="text-slate-700">{categoryLabel(cat)}</span>
                <span className="font-medium text-slate-900">
                  {c.correct}/{c.total}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${c.correct === c.total ? "bg-emerald-500" : c.correct === 0 ? "bg-red-500" : "bg-amber-500"}`}
                  style={{ width: `${Math.max(4, (c.correct / c.total) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <ReminderSignup title="Keep it fresh" blurb="Scams change every week. Get one short practice message a day by email, free." />

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="font-semibold text-slate-900">Your answers</h2>
        <ul className="mt-3 divide-y divide-slate-100">
          {rows.map(({ s, a }) => {
            const ok = isCorrect(s, a);
            const mark = a === "unsure" ? "?" : ok ? "✓" : "✗";
            const markStyle =
              a === "unsure" ? "bg-amber-100 text-amber-800" : ok ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800";
            return (
              <li key={s.id}>
                <Link href={`/scam/${s.id}`} className="flex items-center gap-3 py-2.5 hover:bg-slate-50">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${markStyle}`}>
                    {mark}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base text-slate-800">{s.title}</span>
                    <span className="text-xs text-slate-500">{s.channel === "email" ? "Email" : "Text message"}</span>
                  </span>
                  <span className={`text-xs font-semibold ${s.is_scam ? "text-red-700" : "text-emerald-700"}`}>
                    {s.is_scam ? "Scam" : "Real"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-2 sm:grid-cols-2">
        <Link
          href="/practice?new=1"
          className="rounded-xl bg-slate-900 px-4 py-3 text-center font-semibold text-white hover:bg-slate-800"
        >
          Practice again
        </Link>
        <Link
          href="/daily"
          className="rounded-xl px-4 py-3 text-center font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
        >
          Try today&apos;s challenge
        </Link>
      </div>
      <p className="text-center text-sm text-slate-500">
        Worried about a message you already answered for real?{" "}
        <Link href="/what-now" className="font-medium text-indigo-700 underline">
          Here&apos;s what to do
        </Link>
        .
      </p>
    </div>
  );
}
