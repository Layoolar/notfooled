"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Answer, Scenario } from "../types";
import { signsFor } from "../lib/scenarios";
import { EmailView } from "./EmailView";
import { SmsView } from "./SmsView";
import { AnswerButtons } from "./AnswerButtons";
import { ResultPanel, VerdictBanner } from "./ResultPanel";
import { FindList, FindProvider, useFind, type FindMessage, type ViewMode } from "./find";

/** The training banner and the "situation" card shown above every message. */
export function ScenarioIntro({ scenario }: { scenario: Scenario }) {
  return (
    <>
      <p className="mb-3 rounded-lg bg-amber-100 px-3 py-2 text-center text-xs font-medium text-amber-900">
        Practice message · not real · links won&apos;t open
      </p>
      {scenario.context && (
        <div className="mb-4 rounded-2xl bg-indigo-50 p-4 ring-1 ring-indigo-100">
          <p className="text-xs font-medium uppercase tracking-wide text-indigo-700">The situation</p>
          <p className="mt-1 text-base text-indigo-950">{scenario.context}</p>
        </div>
      )}
    </>
  );
}

export function MessageView({
  scenario,
  mode,
  find,
  onHoverUrl,
}: {
  scenario: Scenario;
  mode: ViewMode;
  find: ReturnType<typeof useFind>;
  onHoverUrl: (url: string | null) => void;
}) {
  const signs = useMemo(() => signsFor(scenario), [scenario]);
  const View = scenario.channel === "email" ? EmailView : SmsView;
  return (
    <FindProvider mode={mode} found={find.found} tap={find.tap}>
      <View scenario={scenario} signs={signs} onHoverUrl={onHoverUrl} />
    </FindProvider>
  );
}

/** Instructions for the find step, under the verdict. */
export function FindIntro({ scenario: s, need }: { scenario: Scenario; need?: number }) {
  const signs = signsFor(s);
  const whole = signs.filter((x) => !x.match).length;
  const hidesAddress = s.channel === "email" && signs.some((x) => x.match && x.target === "sender_address");
  const what = s.is_scam ? "warning signs" : "signs that it's real";
  return (
    <div className="mt-1 space-y-1 text-sm">
      <p>
        <span className="font-semibold">
          Now find {need ? `${need} ${what}` : `the ${what}`}.
        </span>{" "}
        Tap any word, link or part of the message that {s.is_scam ? "gives it away" : "shows you can trust it"}.
      </p>
      {hidesAddress && <p>Tip: tap &ldquo;to me&rdquo; to check the sender&apos;s full address.</p>}
      {whole > 0 && !need && (
        <p className="opacity-80">
          {whole === 1 ? "One more sign is" : `${whole} more signs are`} about the message as a whole. You&apos;ll see{" "}
          {whole === 1 ? "it" : "them"} at the end.
        </p>
      )}
    </div>
  );
}

/** The bar stuck to the bottom of the screen during the find step. */
export function FindBar({
  found,
  total,
  message,
  onDone,
  doneLabel,
  extra,
}: {
  found: number;
  total: number;
  message: FindMessage | null;
  onDone: () => void;
  doneLabel: string;
  extra?: ReactNode;
}) {
  const complete = found >= total;
  const msgStyle =
    message?.tone === "hit" ? "text-emerald-800" : message?.tone === "miss" ? "text-slate-600" : "text-slate-700";
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur">
      <div className="mx-auto max-w-2xl px-4 py-3">
        <div aria-live="polite" className={`min-h-5 text-sm ${msgStyle}`}>
          {message ? (
            <span key={message.key} className="line-clamp-2">
              {message.tone === "hit" && <span className="font-semibold">✓ Found one: </span>}
              {message.text}
            </span>
          ) : (
            <span className="text-slate-500">Tap a word, link or the sender to check it.</span>
          )}
        </div>
        <div className="mt-2 flex items-center gap-3">
          <p className="shrink-0 text-base font-semibold text-slate-900">
            {Math.min(found, total)} of {total} found
          </p>
          {extra}
          <button
            type="button"
            onClick={onDone}
            className={`ml-auto rounded-xl px-4 py-2.5 text-sm font-semibold ${
              complete ? "bg-emerald-600 text-white hover:bg-emerald-700" : "text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
            }`}
          >
            {doneLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Browser-style status bar: where a link really goes, on hover. Only on devices with a mouse. */
export function HoverStatus({ url, raised }: { url: string | null; raised?: boolean }) {
  if (!url) return null;
  return (
    <div
      className={`pointer-events-none fixed left-0 z-40 hidden max-w-[90vw] truncate rounded-r-md border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-700 shadow [@media(hover:hover)]:block ${
        raised ? "bottom-28" : "bottom-0"
      }`}
    >
      {url}
    </div>
  );
}

/**
 * One message, start to finish: the message, the answer buttons, then (optionally) the find step,
 * then the full explanation. Used by practice sessions and the one-message pages.
 */
export function ScenarioPlayer({
  scenario,
  answer,
  onAnswer,
  findEnabled,
  savedFound,
  onFindDone,
  onNext,
  nextLabel,
  children,
}: {
  scenario: Scenario;
  answer: Answer | null;
  onAnswer: (a: Answer) => void;
  findEnabled: boolean;
  /** Signs found in an earlier visit, if the find step was already done. */
  savedFound?: number[];
  onFindDone?: (found: number[]) => void;
  onNext?: () => void;
  nextLabel?: string;
  children?: ReactNode;
}) {
  const signs = useMemo(() => signsFor(scenario), [scenario]);
  const find = useFind(signs);
  const [doneFound, setDoneFound] = useState<number[] | undefined>(savedFound);
  const [listView, setListView] = useState(false);
  const [hoverUrl, setHoverUrl] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const canFind = findEnabled && find.total > 0;
  const mode: ViewMode = !answer ? "hidden" : canFind && !doneFound ? "find" : "reveal";
  const finalFound = doneFound ? new Set(doneFound) : null;

  // Scroll to whatever just appeared: the find instructions, or the explanation.
  const prevMode = useRef(mode);
  useEffect(() => {
    if (prevMode.current === mode) return;
    prevMode.current = mode;
    const el = mode === "find" ? topRef.current : mode === "reveal" ? resultRef.current : null;
    requestAnimationFrame(() => el?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, [mode]);

  function finishFind() {
    const found = [...find.found];
    setDoneFound(found);
    onFindDone?.(found);
  }

  return (
    <div className={mode === "find" ? "pb-36" : undefined}>
      <ScenarioIntro scenario={scenario} />

      <div ref={topRef} className="scroll-mt-20">
        {mode === "find" && answer && (
          <div className="mb-4">
            <VerdictBanner answer={answer} isScam={scenario.is_scam}>
              <FindIntro scenario={scenario} />
            </VerdictBanner>
          </div>
        )}
      </div>

      <MessageView scenario={scenario} mode={mode} find={find} onHoverUrl={setHoverUrl} />

      {mode === "find" ? (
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
              <FindProvider mode={mode} found={find.found} tap={find.tap}>
                <FindList scenario={scenario} signs={signs} />
              </FindProvider>
            </div>
          )}
        </div>
      ) : (
        <AnswerButtons channel={scenario.channel} chosen={answer} onAnswer={onAnswer} />
      )}

      <div ref={resultRef} className="scroll-mt-20">
        {mode === "reveal" && answer && (
          <ResultPanel
            scenario={scenario}
            answer={answer}
            signs={signs}
            found={canFind ? finalFound : null}
            onNext={onNext}
            nextLabel={nextLabel}
          >
            {children}
          </ResultPanel>
        )}
      </div>

      {mode === "find" && (
        <FindBar
          found={find.found.size}
          total={find.total}
          message={find.message}
          onDone={finishFind}
          doneLabel={find.found.size >= find.total ? "See the explanation →" : "Show me the rest"}
        />
      )}
      <HoverStatus url={hoverUrl} raised={mode === "find"} />
    </div>
  );
}
