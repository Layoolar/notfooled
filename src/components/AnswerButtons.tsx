"use client";

import type { Answer, Scenario } from "../types";

const OPTIONS: { value: Answer; label: string; style: string }[] = [
  { value: "legit", label: "It's legit", style: "bg-emerald-600 text-white hover:bg-emerald-700" },
  { value: "scam", label: "It's a scam", style: "bg-red-600 text-white hover:bg-red-700" },
  { value: "unsure", label: "I'm not sure", style: "bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50" },
];

export function AnswerButtons({
  channel,
  chosen,
  onAnswer,
}: {
  channel: Scenario["channel"];
  chosen: Answer | null;
  onAnswer: (a: Answer) => void;
}) {
  const isEmail = channel === "email";
  return (
    <section aria-labelledby="answer-heading" className="mt-6">
      <h3 id="answer-heading" className="text-base font-semibold text-slate-900">
        What do you think about this {isEmail ? "email" : "text"}?
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        {isEmail ? (
          <>
            Tip: tap <span className="font-medium">"to me"</span> to see the sender's full address, and tap links to
            see where they really go.
          </>
        ) : (
          <>Tip: look at who sent it, and tap links to see where they really go.</>
        )}
      </p>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {OPTIONS.map((o) => {
          const isChosen = chosen === o.value;
          const dimmed = chosen !== null && !isChosen;
          return (
            <button
              key={o.value}
              type="button"
              disabled={chosen !== null}
              onClick={() => onAnswer(o.value)}
              aria-pressed={isChosen}
              className={`rounded-xl px-4 py-3 text-base font-semibold transition disabled:cursor-default ${o.style} ${
                dimmed ? "opacity-40" : ""
              } ${isChosen ? "ring-4 ring-slate-900/15" : ""}`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
