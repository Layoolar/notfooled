"use client";

import Link from "next/link";
import { currentStreak, localDate, useProgress } from "../lib/progress";
import { flagTip } from "../lib/labels";
import { useFeatures } from "../lib/features";

/** The parts of the home page that depend on saved progress: daily card, resume, stats, settings. */
export function HomeProgress() {
  const [progress, update] = useProgress();
  const features = useFeatures();

  if (!progress) {
    return (
      <div className="space-y-3">
        <div className="h-28 animate-pulse rounded-2xl bg-white/70" />
        <div className="h-14 animate-pulse rounded-xl bg-slate-300/50" />
      </div>
    );
  }

  const { current, sessions, daily, settings, flagStats } = progress;
  const today = localDate();
  const playedToday = daily.history[today];
  const streak = currentStreak(daily, today);
  const best = sessions.reduce<{ correct: number; total: number } | null>(
    (b, s) => (!b || s.correct / s.total > b.correct / b.total ? s : b),
    null,
  );
  const last = sessions.at(-1);
  // Flag types missed most often in the find step (at least 2 chances, missed more than found).
  const weak = Object.entries(flagStats)
    .filter(([, v]) => v.found + v.missed >= 2 && v.missed > v.found)
    .sort((a, b) => b[1].missed / (b[1].found + b[1].missed) - a[1].missed / (a[1].found + a[1].missed))
    .slice(0, 2);

  return (
    <div className="space-y-5">
      <Link
        href="/daily"
        className="block rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-700 p-5 text-white shadow-sm hover:from-indigo-700 hover:to-indigo-800"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-200">Today&apos;s challenge</p>
            <p className="mt-1 text-lg font-bold">
              {playedToday ? `You scored ${playedToday.score}/100 today` : "One message. Real or scam? Then find the signs."}
            </p>
            <p className="mt-0.5 text-sm text-indigo-100">
              {playedToday ? "See the answer or share your score →" : "About 1 minute →"}
            </p>
          </div>
          <div className="shrink-0 text-center">
            <p className="text-2xl font-bold">{streak > 0 ? `🔥${streak}` : "📅"}</p>
            <p className="text-xs text-indigo-200">{streak > 0 ? "day streak" : "daily"}</p>
          </div>
        </div>
      </Link>

      {current ? (
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="font-semibold text-slate-900">You have a practice in progress</p>
          <p className="mt-1 text-sm text-slate-600">
            Message {current.index + 1} of {current.ids.length}
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link
              href="/practice"
              className="rounded-xl bg-slate-900 px-4 py-3 text-center font-semibold text-white hover:bg-slate-800"
            >
              Continue
            </Link>
            <Link
              href="/practice?new=1"
              className="rounded-xl px-4 py-3 text-center font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
            >
              Start a new one
            </Link>
          </div>
        </section>
      ) : (
        <Link
          href="/practice?new=1"
          className="block w-full rounded-xl bg-slate-900 px-4 py-4 text-center text-lg font-semibold text-white hover:bg-slate-800"
        >
          {sessions.length ? "Practice 10 more messages" : "Start practicing: 10 messages"}
        </Link>
      )}

      {sessions.length > 0 && (
        <section className="grid grid-cols-3 gap-2 text-center">
          <Stat label="Practices done" value={String(sessions.length)} />
          <Stat label="Last score" value={last ? `${last.correct}/${last.total}` : "–"} />
          <Stat label="Best score" value={best ? `${best.correct}/${best.total}` : "–"} />
        </section>
      )}

      {weak.length > 0 && (
        <section className="rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200">
          <h2 className="font-semibold text-amber-900">Signs you often miss</h2>
          <ul className="mt-2 space-y-2">
            {weak.map(([type]) => {
              const t = flagTip(type);
              return (
                <li key={type}>
                  <p className="font-medium text-amber-900">{t.name}</p>
                  <p className="text-sm text-amber-800">{t.tip}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {features.db && (
        <Link
          href="/family"
          className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 hover:ring-indigo-300"
        >
          <span>
            <span className="block font-medium text-slate-900">
              {progress.groups.length ? `Your group${progress.groups.length > 1 ? "s" : ""}: ${progress.groups.map((g) => g.name).join(", ")}` : "Play with family or a class"}
            </span>
            <span className="block text-sm text-slate-500">
              {progress.groups.length ? "See who played today." : "Do the daily challenge together and see each other's streaks."}
            </span>
          </span>
          <span aria-hidden className="text-slate-400">→</span>
        </Link>
      )}

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <input
          type="checkbox"
          checked={settings.findMode}
          onChange={(e) => update((p) => ({ ...p, settings: { ...p.settings, findMode: e.target.checked } }))}
          className="mt-1 h-5 w-5 accent-indigo-600"
        />
        <span>
          <span className="block font-medium text-slate-900">Find the signs myself</span>
          <span className="block text-sm text-slate-500">
            After each answer, tap the warning signs before seeing them. Turn off to see the answers straight away.
          </span>
        </span>
      </label>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
      <p className="text-xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
