"use client";

import type { NumberedSign, Scenario } from "../types";
import { Highlighted } from "./Highlight";
import { MessageBody } from "./MessageBody";

interface Props {
  scenario: Scenario;
  /** All signs for the scenario. Whether they show depends on the view mode (see find.tsx). */
  signs: NumberedSign[];
  onHoverUrl: (url: string | null) => void;
}

/** A phone messaging screen: sender at the top, the text as a bubble, a (non-working) reply bar. */
export function SmsView({ scenario: s, signs, onHoverUrl }: Props) {
  // For SMS the sender name and address are the same thing (a sender ID or a phone number).
  const senderSigns = signs.filter((x) => x.target === "sender_address" || x.target === "sender_name");
  const isNumber = /^\+?[\d\s()-]+$/.test(s.sender_address);

  return (
    <article className="mx-auto max-w-md overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-slate-200">
      {/* Conversation header */}
      <div className="relative flex flex-col items-center border-b border-slate-100 bg-slate-50 px-12 pb-3 pt-4">
        <span aria-hidden className="absolute left-4 top-6 text-2xl leading-none text-blue-600">
          ‹
        </span>
        <div
          aria-hidden
          className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-400 text-lg font-semibold text-white"
        >
          {isNumber ? <PersonIcon /> : s.sender_address.trim()[0]?.toUpperCase()}
        </div>
        <p className="mt-1.5 text-center text-sm font-semibold text-slate-900">
          <Highlighted text={s.sender_address} signs={senderSigns} />
        </p>
        <p className="text-[11px] text-slate-500">Text message</p>
      </div>

      {/* Messages */}
      <div className="min-h-72 px-3 pb-6 pt-4">
        <p className="text-center text-[11px] font-medium text-slate-400">Today {s.received_at}</p>
        <div className="mt-3 max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-bl-md bg-slate-100 px-4 py-2.5 text-base leading-relaxed text-slate-900">
          <MessageBody scenario={s} signs={signs} onHoverUrl={onHoverUrl} />
        </div>
      </div>

      {/* Reply bar (decoration only) */}
      <div aria-hidden className="flex items-center gap-2 border-t border-slate-100 px-3 py-2.5">
        <div className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-400">Text message</div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-400">↑</div>
      </div>
    </article>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
      <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5Z" />
    </svg>
  );
}
