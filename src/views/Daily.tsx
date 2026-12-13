"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Answer, Scenario } from "../types";
import { currentStreak, localDate, recordDaily, useProgress, type DailyResult } from "../lib/progress";
import { DAILY_SECONDS, dailyFor, dailyScore, formatDay, shareText, signsNeeded } from "../lib/daily";
import { isCorrect } from "../lib/session";
import { signsFor } from "../lib/scenarios";
import { FindList, FindProvider, useFind } from "../components/find";
import { AnswerButtons } from "../components/AnswerButtons";
import { ResultPanel, VerdictBanner } from "../components/ResultPanel";
import { FindBar, FindIntro, HoverStatus, MessageView, ScenarioIntro } from "../components/ScenarioPlayer";
import { ShareButton } from "../components/ShareButton";
import { SITE, absoluteUrl } from "../site";
import { beatPercent, get, postDaily, postGroupResults, type DailyStats } from "../lib/api";
import { useFeatures } from "../lib/features";
import { ReminderSignup } from "../components/ReminderSignup";

type Phase = "intro" | "answer" | "find" | "done";

export function Daily({
  scenarios,
  schedule,
  embed = false,
}: {
  scenarios: Scenario[];
  schedule: { date: string; id: string }[];
  embed?: boolean;
}) {
  const [progress, update] = useProgress();
  const features = useFeatures();
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(localDate()), []);

  const scenario = useMemo(() => (today ? dailyFor(today, schedule, scenarios) : null), [today, schedule, scenarios]);

  if (!progress || !today || !scenario) return <p className="py-20 text-center text-slate-500">Loading today&apos;s challenge…</p>;

  const saved = progress.daily.history[today];
  return (
    <Challenge
      key={today}
      today={today}
      scenario={scenario}
      saved={saved}
      streak={currentStreak(progress.daily, today)}
      best={progress.daily.best}
      timedDefault={progress.settings.timed}
      embed={embed}
      onTimedChange={(timed) => update((p) => ({ ...p, settings: { ...p.settings, timed } }))}
      onFinish={(r) => {
        update((p) => recordDaily(p, today, r));
        if (features.db && !progress.daily.history[today]) {
          void postDaily({ date: today, id: r.id, answer: r.answer, score: r.score });
          if (progress.groups.length) void postGroupResults(progress.groups, today, r.score);
        }
      }}
    />
  );
}

function Challenge({
  today,
  scenario: s,
  saved,
  streak,
  best,
  timedDefault,
  embed,
  onTimedChange,
  onFinish,
}: {
  today: string;
  scenario: Scenario;
  saved?: DailyResult;
  streak: number;
  best: number;
  timedDefault: boolean;
  embed: boolean;
  onTimedChange: (timed: boolean) => void;
  onFinish: (r: DailyResult) => void;
}) {
  const signs = useMemo(() => signsFor(s), [s]);
  const need = signsNeeded(s);
  const find = useFind(signs);
  const [phase, setPhase] = useState<Phase>(saved ? "done" : "intro");
  const [timed, setTimed] = useState(timedDefault);
  const [answer, setAnswer] = useState<Answer | null>(saved?.answer ?? null);
  const [result, setResult] = useState<DailyResult | undefined>(saved);
  const [found, setFound] = useState<ReadonlySet<number> | null>(saved ? new Set(saved.foundNs) : null);
  const [hoverUrl, setHoverUrl] = useState<string | null>(null);
  const [listView, setListView] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const topRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const playing = phase === "answer" || phase === "find";
  useEffect(() => {
    if (!deadline || !playing) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [deadline, playing]);
  const secondsLeft = deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : null;

  function start() {
    onTimedChange(timed);
    if (timed) {
      setDeadline(Date.now() + DAILY_SECONDS * 1000);
      setNow(Date.now());
    }
    setPhase("answer");
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function choose(a: Answer) {
    setAnswer(a);
    setPhase("find");
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function finish() {
    if (!answer) return;
    const verdictCorrect = isCorrect(s, answer);
    const count = find.found.size;
    const bonus = timed && deadline !== null && Date.now() <= deadline;
    const r: DailyResult = {
      id: s.id,
      answer,
      foundNs: [...find.found],
      score: dailyScore(verdictCorrect, count, need, bonus),
      verdictCorrect,
      found: count,
      need,
      timed,
      bonus,
    };
    setResult(r);
    setFound(new Set(find.found));
    setPhase("done");
    onFinish(r);
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const linkProps = embed ? { target: "_blank", rel: "noopener" } : {};
  const href = (path: string) => (embed ? absoluteUrl(path) : path);

  return (
    <div className={phase === "find" ? "pb-36" : undefined}>
      <div ref={topRef} className="scroll-mt-20" />
      {/* Header card */}
      <section className="mb-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Daily challenge</p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900">{formatDay(today)}</h1>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-slate-900">{streak > 0 ? `🔥 ${streak}` : "–"}</p>
            <p className="text-xs text-slate-500">day streak</p>
          </div>
        </div>

        {phase === "intro" && (
          <>
            <ol className="mt-4 space-y-1.5 text-base text-slate-700">
              <li>1. Read one message.</li>
              <li>2. Decide: real or scam?</li>
              <li>
                3. Find {s.is_scam ? "3 warning signs" : "the signs"} by tapping them.{" "}
                <span className="text-slate-500">(Some days the message is real.)</span>
              </li>
            </ol>
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50 p-3">
              <input
                type="checkbox"
                checked={timed}
                onChange={(e) => setTimed(e.target.checked)}
                className="mt-1 h-5 w-5 accent-indigo-600"
              />
              <span>
                <span className="block font-medium text-slate-900">Timed mode: {DAILY_SECONDS} seconds</span>
                <span className="block text-sm text-slate-500">
                  For a 10-point bonus. Off by default. Scammers rush you; practice doesn&apos;t have to.
                </span>
              </span>
            </label>
            <button
              type="button"
              onClick={start}
              className="mt-4 w-full rounded-xl bg-slate-900 px-4 py-3.5 text-lg font-semibold text-white hover:bg-slate-800"
            >
              Start today&apos;s challenge
            </button>
          </>
        )}

        {playing && secondsLeft !== null && (
          <p
            className={`mt-3 rounded-lg px-3 py-2 text-center text-sm font-semibold ${
              secondsLeft > 10 ? "bg-slate-100 text-slate-700" : secondsLeft > 0 ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-600"
            }`}
          >
            {secondsLeft > 0 ? `⏱ ${secondsLeft}s left for the bonus` : "Time's up for the bonus. No rush: finish when you're ready."}
          </p>
        )}
      </section>

      {phase === "done" && result && (
        <div ref={resultRef} className="scroll-mt-20">
          <ScoreCard result={result} today={today} streak={streak} best={best} embed={embed} />
          {!embed && (
            <div className="mb-5">
              <ReminderSignup title="Don't break your streak" compact />
            </div>
          )}
        </div>
      )}

      {phase !== "intro" && (
        <>
          {phase === "find" && answer && (
            <div className="mb-4">
              <VerdictBanner answer={answer} isScam={s.is_scam}>
                <FindIntro scenario={s} need={need} />
              </VerdictBanner>
            </div>
          )}
          <ScenarioIntro scenario={s} />
          <MessageView
            scenario={s}
            mode={phase === "answer" ? "hidden" : phase === "find" ? "find" : "reveal"}
            find={find}
            onHoverUrl={setHoverUrl}
          />
          {phase === "answer" && <AnswerButtons channel={s.channel} chosen={answer} onAnswer={choose} />}
          {phase === "find" && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setListView((v) => !v)}
                aria-expanded={listView}
                className="text-sm font-medium text-indigo-700 underline underline-offset-2"
              >
                {listView ? "Hide the list" : "Hard to tap single words? Use a list instead"}
              </button>
              {listView && (
                <div className="mt-3">
                  <FindProvider mode="find" found={find.found} tap={find.tap}>
                    <FindList scenario={s} signs={signs} />
                  </FindProvider>
                </div>
              )}
            </div>
          )}
          {phase === "done" && (
            <ResultPanel scenario={s} answer={answer ?? "unsure"} signs={signs} found={found} />
          )}
        </>
      )}

      {phase === "done" && (
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <Link
            href={href("/practice?new=1")}
            {...linkProps}
            className="rounded-xl bg-slate-900 px-4 py-3 text-center font-semibold text-white hover:bg-slate-800"
          >
            Practice 10 more messages
          </Link>
          <Link
            href={href("/what-now")}
            {...linkProps}
            className="rounded-xl px-4 py-3 text-center font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
          >
            Think you got scammed? What to do
          </Link>
        </div>
      )}

      {phase === "find" && (
        <FindBar
          found={find.found.size}
          total={need}
          message={find.message}
          onDone={finish}
          doneLabel={find.found.size >= need ? "See my score →" : "I'm stuck, show me"}
        />
      )}
      <HoverStatus url={hoverUrl} raised={phase === "find"} />
    </div>
  );
}

function ScoreCard({
  result: r,
  today,
  streak,
  best,
  embed,
}: {
  result: DailyResult;
  today: string;
  streak: number;
  best: number;
  embed: boolean;
}) {
  const signPoints = Math.round((60 * Math.min(r.found, r.need)) / Math.max(r.need, 1));
  const { db } = useFeatures();
  const [beat, setBeat] = useState<number | null>(null);
  useEffect(() => {
    if (!db) return;
    let live = true;
    // Give our own result a moment to be counted first.
    const t = setTimeout(() => get<DailyStats>(`/api/daily-stats/${today}`).then((s) => live && setBeat(beatPercent(s, r.score))), 800);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [db, today, r.score]);
  return (
    <section className="mb-5 rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
      <p className="text-sm font-medium uppercase tracking-wide text-slate-500">Today&apos;s score</p>
      <p className="mt-1 text-5xl font-bold text-slate-900">
        {r.score}
        <span className="text-2xl text-slate-400">/100</span>
      </p>
      <dl className="mx-auto mt-4 grid max-w-xs grid-cols-[1fr_auto] gap-y-1 text-left text-sm">
        <dt className="text-slate-600">{r.verdictCorrect ? "✅ Right verdict" : "❌ Wrong verdict"}</dt>
        <dd className="font-medium text-slate-900">+{r.verdictCorrect ? 40 : 0}</dd>
        <dt className="text-slate-600">
          🔍 Found {Math.min(r.found, r.need)} of {r.need} signs
        </dt>
        <dd className="font-medium text-slate-900">+{signPoints}</dd>
        {r.timed && (
          <>
            <dt className="text-slate-600">{r.bonus ? "⚡ Beat the clock" : "⏱ Over time (no penalty)"}</dt>
            <dd className="font-medium text-slate-900">+{r.bonus ? 10 : 0}</dd>
          </>
        )}
      </dl>
      {beat !== null && (
        <p className="mt-3 text-sm font-medium text-indigo-700">You scored higher than {beat}% of today&apos;s players.</p>
      )}
      <p className="mt-4 text-sm text-slate-600">
        {streak > 0 ? `🔥 ${streak}-day streak` : "Start a streak tomorrow"} · best {best}
      </p>
      <p className="mt-1 text-sm text-slate-500">A new message every day. Come back tomorrow.</p>
      <div className="mt-4 flex justify-center">
        <ShareButton
          label="Share my score"
          text={shareText({
            date: today,
            score: r.score,
            verdictCorrect: r.verdictCorrect,
            found: r.found,
            need: r.need,
            streak,
            url: absoluteUrl("/daily"),
          })}
        />
      </div>
      {embed && (
        <p className="mt-3 text-xs text-slate-400">
          Daily challenge by{" "}
          <a href={absoluteUrl("/")} target="_blank" rel="noopener" className="underline">
            {SITE.name}
          </a>
        </p>
      )}
    </section>
  );
}
