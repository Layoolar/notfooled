"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { NumberedSign, Scenario } from "../types";
import { locatable } from "../lib/scenarios";

/**
 * How a message shows its signs:
 * - hidden: before answering, plain message
 * - find: the learner taps words to find the signs; found ones are highlighted
 * - reveal: every sign highlighted
 */
export type ViewMode = "hidden" | "find" | "reveal";

interface FindCtx {
  mode: ViewMode;
  found: ReadonlySet<number>;
  /** Called when the learner taps something. `hits` are the signs at that spot (empty = a miss). */
  tap: (hits: NumberedSign[], el?: HTMLElement | null) => void;
}

const Ctx = createContext<FindCtx>({ mode: "hidden", found: new Set(), tap: () => {} });

export const useFindCtx = () => useContext(Ctx);

/** Whether a sign should be drawn (highlight + number) right now. */
export function useSignVisible() {
  const { mode, found } = useFindCtx();
  return (sign?: NumberedSign) => !!sign && (mode === "reveal" || (mode === "find" && found.has(sign.n)));
}

export function FindProvider({
  mode,
  found,
  tap,
  children,
}: {
  mode: ViewMode;
  found: ReadonlySet<number>;
  tap: FindCtx["tap"];
  children: ReactNode;
}) {
  const value = useMemo(() => ({ mode, found, tap }), [mode, found, tap]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export type FindMessage = { tone: "hit" | "miss" | "info"; text: string; key: number };

function flash(el: HTMLElement | null | undefined, color: string) {
  el?.animate?.([{ backgroundColor: color }, { backgroundColor: "transparent" }], { duration: 700, easing: "ease-out" });
}

/** State for the find step: which signs have been found, and the feedback for the last tap. */
export function useFind(signs: NumberedSign[]) {
  const targets = useMemo(() => locatable(signs), [signs]);
  const [found, setFound] = useState<ReadonlySet<number>>(() => new Set());
  const [message, setMessage] = useState<FindMessage | null>(null);

  const tap = useCallback<FindCtx["tap"]>(
    (hits, el) => {
      const fresh = hits.filter((h) => h.match && !found.has(h.n));
      const key = Date.now();
      if (fresh.length) {
        setFound((prev) => new Set([...prev, ...fresh.map((h) => h.n)]));
        setMessage({ tone: "hit", text: fresh[0].text, key });
      } else if (hits.length) {
        setMessage({ tone: "info", text: "You already found that one. Keep looking.", key });
      } else {
        flash(el, "#cbd5e1");
        setMessage({ tone: "miss", text: "Not this one. Keep looking.", key });
      }
    },
    [found],
  );

  return { found, total: targets.length, targets, message, tap };
}

/**
 * The same parts of the message as buttons: sender, subject, each sentence, links and attachments.
 * For keyboards, screen readers, and anyone who finds tapping single words fiddly. Every part is
 * listed, warning sign or not, so the list doesn't give the answer away.
 */
export function FindList({ scenario: s, signs }: { scenario: Scenario; signs: NumberedSign[] }) {
  const { found, tap } = useFindCtx();
  const [tapped, setTapped] = useState<Record<number, boolean>>({});
  const items = useMemo(() => listItems(s, signs), [s, signs]);

  return (
    <ul className="space-y-2">
      {items.map((item, i) => {
        const hit = tapped[i] !== undefined && item.hits.length > 0;
        const allFound = hit && item.hits.every((h) => found.has(h.n));
        const style =
          tapped[i] === undefined
            ? "bg-white ring-slate-300 hover:bg-slate-50"
            : allFound
              ? "bg-emerald-50 ring-emerald-400"
              : "bg-slate-100 text-slate-500 ring-slate-200";
        return (
          <li key={i}>
            <button
              type="button"
              onClick={(e) => {
                setTapped((t) => ({ ...t, [i]: true }));
                tap(item.hits, e.currentTarget);
              }}
              className={`block w-full rounded-xl px-4 py-3 text-left ring-1 transition ${style}`}
            >
              <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">
                {item.label}
                {tapped[i] !== undefined && (allFound ? " · ✓ found" : item.hits.length ? "" : " · not this one")}
              </span>
              <span className="block break-words text-base text-slate-800">{item.text}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

interface Item {
  label: string;
  text: string;
  hits: NumberedSign[];
}

function listItems(s: Scenario, signs: NumberedSign[]): Item[] {
  const on = (...targets: string[]) => signs.filter((x) => x.match && targets.includes(x.target));
  const items: Item[] = [];
  const isEmail = s.channel === "email";

  items.push({
    label: "Sender",
    text: isEmail ? `${s.sender_name} <${s.sender_address}>` : s.sender_address,
    hits: on("sender_name", "sender_address"),
  });
  if (isEmail && s.subject) items.push({ label: "Subject", text: s.subject, hits: on("subject") });

  // Sentences of the body, as displayed (link markers replaced by their labels).
  const body = s.body.replace(/\[\[(.+?)\]\]/g, "$1");
  const bodySigns = on("body").map((sign) => {
    const start = body.indexOf(sign.match!);
    return { sign, start, end: start + sign.match!.length };
  });
  // A sentence ends at . ! ? followed by a space or the end, so "$6.99" and "site.example" stay whole.
  for (const m of body.matchAll(/(?:[^\n.!?]|[.!?](?!\s|$))+[.!?]*/g)) {
    const text = m[0].trim();
    if (text.length < 2) continue;
    const start = m.index!;
    const end = start + m[0].length;
    items.push({
      label: "Message",
      text,
      hits: bodySigns.filter((b) => b.start >= 0 && b.start < end && b.end > start).map((b) => b.sign),
    });
  }

  for (const l of s.links) {
    items.push({ label: "Link", text: l.label, hits: on("link").filter((x) => x.match === l.label) });
  }
  for (const a of s.attachments ?? []) {
    items.push({ label: "Attachment", text: a.filename, hits: on("attachment").filter((x) => x.match === a.filename) });
  }
  return items;
}
