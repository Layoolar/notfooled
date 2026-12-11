import type { NumberedSign } from "../types";

export type Segment = { text: string; sign?: NumberedSign };

/**
 * Splits text into plain and highlighted pieces. Each sign marks the first place its
 * `match` appears. Overlapping matches are skipped (the earlier one wins).
 */
export function segment(text: string, signs: NumberedSign[]): Segment[] {
  const hits = signs
    .filter((s) => s.match)
    .map((s) => ({ sign: s, start: text.indexOf(s.match!), end: 0 }))
    .filter((h) => h.start >= 0)
    .map((h) => ({ ...h, end: h.start + h.sign.match!.length }))
    .sort((a, b) => a.start - b.start);

  const out: Segment[] = [];
  let pos = 0;
  for (const h of hits) {
    if (h.start < pos) continue;
    if (h.start > pos) out.push({ text: text.slice(pos, h.start) });
    out.push({ text: text.slice(h.start, h.end), sign: h.sign });
    pos = h.end;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}

export type BodyPart = { kind: "text"; text: string } | { kind: "link"; label: string };

/** Splits an email body on [[link label]] markers. */
export function splitBody(body: string): BodyPart[] {
  const parts: BodyPart[] = [];
  const re = /\[\[(.+?)\]\]/g;
  let last = 0;
  for (const m of body.matchAll(re)) {
    if (m.index! > last) parts.push({ kind: "text", text: body.slice(last, m.index) });
    parts.push({ kind: "link", label: m[1] });
    last = m.index! + m[0].length;
  }
  if (last < body.length) parts.push({ kind: "text", text: body.slice(last) });
  return parts;
}

/** Link labels that look like web addresses are shown as text links; others as buttons. */
export const looksLikeUrl = (label: string) => /^[^\s]+\.[^\s]+$/.test(label);
