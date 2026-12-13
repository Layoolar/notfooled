"use client";

import Link from "next/link";
import { useState } from "react";
import type { Answer, Scenario } from "../types";
import { useProgress } from "../lib/progress";
import { ScenarioPlayer } from "../components/ScenarioPlayer";
import { ShareButton } from "../components/ShareButton";
import { absoluteUrl } from "../site";
import { postSessionAnswers } from "../lib/api";
import { useFeatures } from "../lib/features";

/** One message on its own page: try it, then go on to a full practice. */
export function Single({ scenario }: { scenario: Scenario }) {
  const [progress] = useProgress();
  const [answer, setAnswer] = useState<Answer | null>(null);
  const features = useFeatures();
  function choose(a: Answer) {
    if (answer) return;
    setAnswer(a);
    if (features.db) void postSessionAnswers([{ id: scenario.id, answer: a }]);
  }

  return (
    <ScenarioPlayer
      scenario={scenario}
      answer={answer}
      onAnswer={choose}
      findEnabled={progress?.settings.findMode ?? true}
    >
      <div className="rounded-2xl bg-indigo-50 p-5 ring-1 ring-indigo-100">
        <p className="font-semibold text-indigo-950">Want more practice?</p>
        <p className="mt-1 text-sm text-indigo-900">Try 10 messages in a row, or today&apos;s daily challenge.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Link
            href="/practice?new=1"
            className="rounded-xl bg-slate-900 px-4 py-3 text-center font-semibold text-white hover:bg-slate-800"
          >
            Practice 10 messages
          </Link>
          <Link
            href="/daily"
            className="rounded-xl bg-white px-4 py-3 text-center font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
          >
            Today&apos;s challenge
          </Link>
        </div>
        <div className="mt-3">
          <ShareButton
            text={`Can you tell if this ${scenario.channel === "email" ? "email" : "text"} is a scam? Try it:`}
            url={absoluteUrl(`/scam/${scenario.id}`)}
            label="Send this to someone"
          />
        </div>
      </div>
    </ScenarioPlayer>
  );
}
