"use client";

import { useState, type ReactNode } from "react";
import type { Answer, NumberedSign, Scenario } from "../types";
import { Badge } from "./Highlight";
import { Provenance } from "./Provenance";
import { CrowdStats } from "./CrowdStats";

const WHERE: Record<string, string> = {
  sender_name: "Sender name",
  sender_address: "Sender's address",
  subject: "Subject",
  body: "Message",
  link: "Link",
  attachment: "Attachment",
};

export function verdict(answer: Answer, isScam: boolean) {
  if (answer === "unsure")
    return {
      tone: "amber",
      title: isScam ? "It's a scam." : "It's real.",
      note: "\"Not sure\" is an honest answer, and much better than guessing. Here's what to look for next time.",
    };
  const correct = (answer === "scam") === isScam;
  if (correct)
    return isScam
      ? { tone: "green", title: "Well spotted. This is a scam.", note: null }
      : { tone: "green", title: "Right. This message is real.", note: null };
  return isScam
    ? { tone: "red", title: "Careful. This one is a scam.", note: "Here's how you could have known." }
    : {
        tone: "red",
        title: "This one is actually real.",
        note: "Being careful is good, but treating every message as a scam means missing real ones. Here's how to tell.",
      };
}

const BANNER: Record<string, string> = {
  green: "bg-emerald-50 text-emerald-900 ring-emerald-200",
  red: "bg-red-50 text-red-900 ring-red-200",
  amber: "bg-amber-50 text-amber-900 ring-amber-200",
};

export function VerdictBanner({ answer, isScam, children }: { answer: Answer; isScam: boolean; children?: ReactNode }) {
  const v = verdict(answer, isScam);
  return (
    <div className={`rounded-2xl p-4 ring-1 ${BANNER[v.tone]}`}>
      <p className="text-lg font-bold">{v.title}</p>
      {children ?? (v.note && <p className="mt-1 text-sm">{v.note}</p>)}
    </div>
  );
}

export function ResultPanel({
  scenario: s,
  answer,
  signs,
  found,
  onNext,
  nextLabel,
  children,
}: {
  scenario: Scenario;
  answer: Answer;
  signs: NumberedSign[];
  /** Signs the learner found in the find step, or null if they skipped it. */
  found?: ReadonlySet<number> | null;
  onNext?: () => void;
  nextLabel?: string;
  children?: ReactNode;
}) {
  const findable = signs.filter((x) => x.match).length;
  const foundCount = found ? signs.filter((x) => x.match && found.has(x.n)).length : 0;

  return (
    <section aria-live="polite" className="mt-6 space-y-5">
      <VerdictBanner answer={answer} isScam={s.is_scam}>
        {found ? (
          <p className="mt-1 text-sm">
            You found {foundCount} of {findable} {s.is_scam ? "warning signs" : "signs it's real"}.
            {foundCount < findable && " The ones you missed are below."}
          </p>
        ) : undefined}
      </VerdictBanner>

      <CrowdStats id={s.id} isScam={s.is_scam} />

      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <h3 className="font-semibold text-slate-900">
          {s.is_scam ? "How you could have known" : "How you can tell it's real"}
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          The numbers match the highlights in the {s.channel === "email" ? "email" : "text"} above.
        </p>
        <ol className="mt-3 space-y-3">
          {signs.map((sign) => {
            const wasFound = found?.has(sign.n);
            const wasMissed = found && sign.match && !wasFound;
            return (
              <li key={sign.n} className="flex gap-3">
                <Badge sign={sign} />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {!sign.match
                      ? "Whole message"
                      : s.channel !== "email" && sign.target.startsWith("sender")
                        ? "Sender"
                        : WHERE[sign.target]}
                    {wasFound && <span className="ml-2 normal-case tracking-normal text-emerald-700">✓ you found this</span>}
                    {wasMissed && <span className="ml-2 normal-case tracking-normal text-amber-700">missed</span>}
                  </p>
                  <p className="text-base text-slate-800">{sign.text}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-5 text-base leading-relaxed text-slate-700">{s.explanation}</p>

        <div className="mt-5 rounded-xl bg-slate-50 p-4">
          <h4 className="text-sm font-semibold text-slate-900">What to do</h4>
          <p className="mt-1 text-base text-slate-700">{s.correct_action}</p>
        </div>

        <div className="mt-4">
          <Provenance scenario={s} />
        </div>
      </div>

      <FollowUp key={s.id} question={s.follow_up.question} options={s.follow_up.options} />

      {children}

      {onNext && (
        <button
          type="button"
          onClick={onNext}
          className="w-full rounded-xl bg-slate-900 px-4 py-3 text-base font-semibold text-white hover:bg-slate-800"
        >
          {nextLabel}
        </button>
      )}
    </section>
  );
}

function FollowUp({ question, options }: Scenario["follow_up"]) {
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">Quick question</p>
      <h3 className="mt-1 font-semibold text-slate-900">{question}</h3>
      <div className="mt-3 space-y-2">
        {options.map((o, i) => {
          const isPicked = picked === i;
          const show = picked !== null && (isPicked || o.correct);
          const style =
            picked === null
              ? "ring-slate-300 hover:bg-slate-50"
              : o.correct
                ? "bg-emerald-50 ring-emerald-400"
                : isPicked
                  ? "bg-red-50 ring-red-400"
                  : "opacity-50 ring-slate-200";
          return (
            <button
              key={i}
              type="button"
              disabled={picked !== null}
              onClick={() => setPicked(i)}
              className={`block w-full rounded-xl px-4 py-3 text-left ring-1 transition disabled:cursor-default ${style}`}
            >
              <span className="text-base text-slate-800">{o.text}</span>
              {show && (
                <span className={`mt-1 block text-sm ${o.correct ? "text-emerald-800" : "text-red-800"}`}>
                  {o.correct ? "✓ " : "✗ "}
                  {o.feedback}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
