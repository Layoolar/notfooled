"use client";

import { useState } from "react";
import type { Link, NumberedSign, Scenario } from "../types";
import { looksLikeUrl, splitBody } from "../lib/highlight";
import { Badge, Highlighted } from "./Highlight";
import { useFindCtx, useSignVisible } from "./find";

/** The message text with [[links]] rendered and signs shown according to the view mode. Shared by email and SMS. */
export function MessageBody({
  scenario: s,
  signs,
  onHoverUrl,
}: {
  scenario: Scenario;
  signs: NumberedSign[];
  onHoverUrl: (url: string | null) => void;
}) {
  const bodySigns = signs.filter((x) => x.target === "body");
  const linkSigns = signs.filter((x) => x.target === "link");
  const parts = splitBody(s.body);
  return (
    <>
      {parts.map((part, i) => {
        const prev = parts[i - 1];
        // A button link is already its own block, so drop the line break right after it.
        const afterButton = prev?.kind === "link" && !looksLikeUrl(prev.label);
        return part.kind === "text" ? (
          <Highlighted key={i} text={afterButton ? part.text.replace(/^\n/, "") : part.text} signs={bodySigns} />
        ) : (
          <MessageLink
            key={i}
            link={s.links.find((l) => l.label === part.label) ?? { label: part.label, url: "" }}
            sign={linkSigns.find((x) => x.match === part.label)}
            onHoverUrl={onHoverUrl}
          />
        );
      })}
    </>
  );
}

/**
 * A link that never navigates. Hover shows the real destination in the status bar (like a
 * browser); tap/click shows it inline, which is how we teach "check before you click".
 */
function MessageLink({
  link,
  sign,
  onHoverUrl,
}: {
  link: Link;
  sign?: NumberedSign;
  onHoverUrl: (url: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const { mode, tap } = useFindCtx();
  const visible = useSignVisible()(sign);
  const isText = looksLikeUrl(link.label);
  const ring = visible && sign
    ? sign.tone === "red"
      ? "ring-2 ring-red-400 ring-offset-2"
      : "ring-2 ring-emerald-400 ring-offset-2"
    : "";

  return (
    <span className={isText ? "inline" : "my-2 block"}>
      <button
        type="button"
        onClick={(e) => {
          setOpen((v) => !v);
          if (mode === "find") tap(sign ? [sign] : [], e.currentTarget);
        }}
        onMouseEnter={() => onHoverUrl(link.url)}
        onMouseLeave={() => onHoverUrl(null)}
        onFocus={() => onHoverUrl(link.url)}
        onBlur={() => onHoverUrl(null)}
        aria-expanded={open}
        className={
          isText
            ? `break-all rounded text-left text-blue-700 underline underline-offset-2 ${ring}`
            : `rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white ${ring}`
        }
      >
        {link.label}
      </button>
      {visible && sign && <Badge sign={sign} />}
      {open && (
        <span className="mt-2 block rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <span className="block font-semibold">This link really goes to:</span>
          <span className="block break-all font-mono text-sm">{link.url}</span>
          <span className="mt-1 block text-xs text-amber-800">
            On a real phone, long-press a link to see this. On a computer, hover over it. Training links never open.
          </span>
        </span>
      )}
    </span>
  );
}
