"use client";

import type { NumberedSign } from "../types";
import { segment } from "../lib/highlight";
import { useFindCtx } from "./find";

export function Badge({ sign }: { sign: NumberedSign }) {
  const bg = sign.tone === "red" ? "bg-red-600" : "bg-emerald-600";
  return (
    <span
      aria-label={`sign ${sign.n}`}
      className={`ml-0.5 inline-flex h-5 w-5 shrink-0 select-none items-center justify-center rounded-full align-middle text-[11px] font-bold leading-none text-white ${bg}`}
    >
      {sign.n}
    </span>
  );
}

function Mark({ text, sign }: { text: string; sign: NumberedSign }) {
  return (
    <span className="whitespace-pre-wrap">
      <mark
        className={`rounded px-0.5 text-inherit ring-1 ${
          sign.tone === "red" ? "bg-red-100 ring-red-300" : "bg-emerald-100 ring-emerald-300"
        }`}
      >
        {text}
      </mark>
      <Badge sign={sign} />
    </span>
  );
}

/**
 * Text that may contain signs. Before answering it is plain text. In the find step every word can be
 * tapped, and found signs are highlighted. After that, every sign is highlighted.
 */
export function Highlighted({ text, signs }: { text: string; signs: NumberedSign[] }) {
  const { mode, found, tap } = useFindCtx();
  if (mode === "hidden" || (mode === "reveal" && signs.length === 0)) return <>{text}</>;

  const segs = segment(text, signs);
  if (mode === "reveal") {
    return (
      <>
        {segs.map((seg, i) => (seg.sign ? <Mark key={i} text={seg.text} sign={seg.sign} /> : <span key={i}>{seg.text}</span>))}
      </>
    );
  }

  return (
    <>
      {segs.map((seg, i) =>
        seg.sign && found.has(seg.sign.n) ? (
          <Mark key={i} text={seg.text} sign={seg.sign} />
        ) : (
          <TapWords
            key={i}
            text={seg.text}
            own={seg.sign}
            // A tap on the word right before or after a sign counts too: fingers aren't precise.
            before={segs[i - 1]?.sign}
            after={segs[i + 1]?.sign}
            onTap={tap}
          />
        ),
      )}
    </>
  );
}

function TapWords({
  text,
  own,
  before,
  after,
  onTap,
}: {
  text: string;
  own?: NumberedSign;
  before?: NumberedSign;
  after?: NumberedSign;
  onTap: (hits: NumberedSign[], el?: HTMLElement | null) => void;
}) {
  const parts = text.match(/\S+|\s+/g) ?? [];
  const words = parts.flatMap((p, i) => (/\S/.test(p) ? [i] : []));
  const first = words[0];
  const last = words.at(-1);

  return (
    <>
      {parts.map((p, i) => {
        if (!/\S/.test(p)) return <span key={i}>{p}</span>;
        const hits = own ? [own] : [...(i === first && before ? [before] : []), ...(i === last && after ? [after] : [])];
        return (
          <span
            key={i}
            onClick={(e) => {
              e.stopPropagation();
              onTap(hits, e.currentTarget);
            }}
            className="cursor-pointer rounded-sm decoration-amber-400 decoration-2 underline-offset-4 [@media(hover:hover)]:hover:bg-amber-100"
          >
            {p}
          </span>
        );
      })}
    </>
  );
}
