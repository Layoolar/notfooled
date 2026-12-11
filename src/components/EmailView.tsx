"use client";

import { useState } from "react";
import type { NumberedSign, Scenario, Target } from "../types";
import { Badge, Highlighted } from "./Highlight";
import { MessageBody } from "./MessageBody";
import { brandFor } from "../lib/brands";
import { useFindCtx, useSignVisible } from "./find";

interface Props {
  scenario: Scenario;
  /** All signs for the scenario. Whether they show depends on the view mode (see find.tsx). */
  signs: NumberedSign[];
  /** Called with a link's real destination while the pointer is over it (null when it leaves). */
  onHoverUrl: (url: string | null) => void;
}

export function EmailView({ scenario: s, signs, onHoverUrl }: Props) {
  const { mode, tap } = useFindCtx();
  const visible = useSignVisible();
  const [detailsOpen, setDetailsOpen] = useState(false);
  // In the find step the learner has to open the details themselves: that's part of the skill.
  const showDetails = detailsOpen || mode === "reveal";
  const on = (t: Target) => signs.filter((x) => x.target === t);
  const brand = brandFor(s.brand);

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
      {/* Mail app toolbar */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 text-sm text-slate-500">
        <span>← Inbox</span>
        <span className="flex gap-4" aria-hidden>
          <span>Archive</span>
          <span>Delete</span>
        </span>
      </div>

      <div className="px-4 pb-6 pt-4 sm:px-6">
        <h2 className="text-xl font-semibold leading-snug text-slate-900">
          <Highlighted text={s.subject ?? ""} signs={on("subject")} />
        </h2>

        {/* Sender row */}
        <div className="mt-4 flex items-start gap-3">
          <div
            aria-hidden
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-base font-semibold text-white"
            style={brand ? { backgroundColor: brand.color, color: brand.text_color } : undefined}
          >
            {s.sender_name.trim()[0]?.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <button
                type="button"
                onClick={() => setDetailsOpen((v) => !v)}
                className="truncate text-left font-semibold text-slate-900"
              >
                <Highlighted text={s.sender_name} signs={on("sender_name")} />
              </button>
              <span className="shrink-0 text-xs text-slate-500">{s.received_at}</span>
            </div>
            <button
              type="button"
              onClick={() => setDetailsOpen((v) => !v)}
              aria-expanded={showDetails}
              className="rounded text-sm text-slate-500 hover:text-slate-700"
            >
              to me {showDetails ? "▴" : "▾"}
            </button>

            {showDetails && (
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-slate-50 p-3 text-sm">
                <dt className="text-slate-500">From</dt>
                <dd className="min-w-0 break-all text-slate-800">
                  {s.sender_name}{" "}
                  <span className="text-slate-600">
                    &lt;<Highlighted text={s.sender_address} signs={on("sender_address")} />&gt;
                  </span>
                </dd>
                <dt className="text-slate-500">To</dt>
                <dd className="text-slate-800">me</dd>
                <dt className="text-slate-500">Time</dt>
                <dd className="text-slate-800">{s.received_at}</dd>
              </dl>
            )}
          </div>
        </div>

        {/* Body. Branded emails get a header band in the brand's colors with its name as plain text
            (never an official logo file: see content/brands.json). */}
        {brand ? (
          <div className="mt-5 overflow-hidden rounded-xl ring-1 ring-slate-200">
            <div
              className="px-5 py-3 text-lg font-extrabold tracking-wide"
              style={{ backgroundColor: brand.color, color: brand.text_color }}
            >
              {brand.wordmark}
            </div>
            <div className="whitespace-pre-wrap px-5 py-4 text-base leading-relaxed text-slate-800">
              <MessageBody scenario={s} signs={signs} onHoverUrl={onHoverUrl} />
            </div>
          </div>
        ) : (
          <div className="mt-5 whitespace-pre-wrap text-base leading-relaxed text-slate-800">
            <MessageBody scenario={s} signs={signs} onHoverUrl={onHoverUrl} />
          </div>
        )}

        {s.attachments && s.attachments.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {s.attachments.map((a) => {
              const sign = on("attachment").find((x) => x.match === a.filename);
              const show = visible(sign);
              const ring = show && sign ? (sign.tone === "red" ? "ring-2 ring-red-400" : "ring-2 ring-emerald-400") : "";
              return (
                <span key={a.filename} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={(e) => mode === "find" && tap(sign ? [sign] : [], e.currentTarget)}
                    className={`rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 ${ring} ${
                      mode === "find" ? "cursor-pointer" : "cursor-default"
                    }`}
                  >
                    📎 {a.filename}
                  </button>
                  {show && sign && <Badge sign={sign} />}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
}
