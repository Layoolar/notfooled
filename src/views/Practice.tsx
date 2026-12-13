"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Answer, Scenario } from "../types";
import { recordFlags, useProgress, type Session } from "../lib/progress";
import { isCorrect, pickSession } from "../lib/session";
import { signsFor } from "../lib/scenarios";
import { ScenarioPlayer } from "../components/ScenarioPlayer";
import { postSessionAnswers } from "../lib/api";
import { useFeatures } from "../lib/features";

/** Number of answered messages in a session that were answered correctly. */
function countCorrect(session: Session, byId: Map<string, Scenario>) {
  return session.ids.filter((id) => {
    const a = session.answers[id];
    const s = byId.get(id);
    return a && s && isCorrect(s, a);
  }).length;
}

export function Practice({ scenarios }: { scenarios: Scenario[] }) {
  const byId = useMemo(() => new Map(scenarios.map((s) => [s.id, s])), [scenarios]);
  const knownIds = useMemo(() => new Set(byId.keys()), [byId]);
  const [progress, update] = useProgress(knownIds);
  const router = useRouter();
  const params = useSearchParams();
  const wantsNew = params.get("new") === "1";
  const started = useRef(false);
  const features = useFeatures();

  // Start a session if there isn't one (or the learner asked for a new one), once progress has loaded.
  useEffect(() => {
    if (!progress || started.current) return;
    started.current = true;
    if (wantsNew || !progress.current) {
      const ids = pickSession(scenarios, progress.scenarios);
      update((p) => ({ ...p, current: { ids, index: 0, answers: {}, found: {} } }));
    }
    // Drop ?new=1 so a reload resumes instead of starting over.
    if (wantsNew) router.replace("/practice", { scroll: false });
  }, [progress, wantsNew, scenarios, update, router]);

  const session = progress?.current;
  const scenario = session ? byId.get(session.ids[session.index]) : undefined;

  if (!progress || !session || !scenario) {
    return <p className="py-20 text-center text-slate-500">Loading your practice…</p>;
  }

  function answer(a: Answer) {
    update((p) => {
      const cur = p.current;
      if (!cur) return p;
      const id = cur.ids[cur.index];
      const s = byId.get(id);
      if (!s || cur.answers[id]) return p; // already answered
      const stat = p.scenarios[id] ?? { seen: 0, correct: 0 };
      return {
        ...p,
        current: { ...cur, answers: { ...cur.answers, [id]: a } },
        scenarios: { ...p.scenarios, [id]: { seen: stat.seen + 1, correct: stat.correct + (isCorrect(s, a) ? 1 : 0) } },
      };
    });
  }

  function findDone(found: number[]) {
    update((p) => {
      const cur = p.current;
      if (!cur || !scenario) return p;
      const flags = scenario.is_scam
        ? signsFor(scenario)
            .filter((x) => x.match)
            .map((x) => ({ type: x.type, found: found.includes(x.n) }))
        : [];
      return {
        ...p,
        current: { ...cur, found: { ...cur.found, [scenario.id]: found } },
        flagStats: recordFlags(p.flagStats, flags),
      };
    });
  }

  function next() {
    if (!session) return;
    if (session.index + 1 < session.ids.length) {
      update((p) => (p.current ? { ...p, current: { ...p.current, index: p.current.index + 1 } } : p));
      window.scrollTo({ top: 0 });
      return;
    }
    const done = session;
    // Anonymous counts for "X% of players got this right". One request per finished session.
    if (features.db)
      void postSessionAnswers(done.ids.filter((id) => done.answers[id]).map((id) => ({ id, answer: done.answers[id] })));
    update((p) => ({
      ...p,
      current: null,
      lastFinished: done,
      sessions: [...p.sessions, { date: new Date().toISOString(), correct: countCorrect(done, byId), total: done.ids.length }],
    }));
    router.push("/results");
  }

  const answered = !!session.answers[scenario.id];
  const pct = ((session.index + (answered ? 1 : 0)) / session.ids.length) * 100;

  return (
    <>
      <div className="mb-4">
        <div className="flex items-baseline justify-between text-sm text-slate-600">
          <span>
            Message {session.index + 1} of {session.ids.length}
          </span>
          <span>{countCorrect(session, byId)} correct</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <ScenarioPlayer
        key={scenario.id}
        scenario={scenario}
        answer={session.answers[scenario.id] ?? null}
        onAnswer={answer}
        findEnabled={progress.settings.findMode}
        savedFound={session.found?.[scenario.id]}
        onFindDone={findDone}
        onNext={next}
        nextLabel={session.index + 1 === session.ids.length ? "See my results →" : "Next message →"}
      />
    </>
  );
}
