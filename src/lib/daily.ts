import type { Scenario } from "../types";
import { locatable, signsFor } from "./scenarios";
import { SITE } from "../site";

export const DAILY_SECONDS = 30;

/** How many signs the daily challenge asks for: 3 warning signs in a scam, 2 signs a real message is real. */
export const signsNeeded = (s: Scenario) => Math.min(s.is_scam ? 3 : 2, locatable(signsFor(s)).length);

/** A scenario works as a daily challenge if it has enough signs to find by tapping. */
export const dailyEligible = (s: Scenario) => locatable(signsFor(s)).length >= (s.is_scam ? 3 : 2);

/** Small, stable string hash (FNV-1a), so every visitor gets the same fallback pick for a date. */
function hash(str: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Today's scenario: from the hand-written schedule, or a stable pick from the date if there's no entry. */
export function dailyFor(date: string, schedule: { date: string; id: string }[], all: Scenario[]): Scenario {
  const pool = all.filter(dailyEligible);
  const planned = schedule.find((e) => e.date === date);
  const fromPlan = planned && pool.find((s) => s.id === planned.id);
  if (fromPlan) return fromPlan;
  const sorted = [...pool].sort((a, b) => a.id.localeCompare(b.id));
  return sorted[hash(date) % sorted.length];
}

/**
 * Score out of 100: 40 for the right verdict, 60 shared across the signs asked for.
 * Finishing a timed challenge in time adds 10, up to 100. Wrong taps never cost points.
 */
export function dailyScore(verdictCorrect: boolean, found: number, need: number, bonus: boolean) {
  const base = (verdictCorrect ? 40 : 0) + Math.round((60 * Math.min(found, need)) / Math.max(need, 1));
  return Math.min(100, base + (bonus ? 10 : 0));
}

export function formatDay(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

/** The text people share. It never gives away the answer. */
export function shareText(opts: {
  date: string;
  score: number;
  verdictCorrect: boolean;
  found: number;
  need: number;
  streak: number;
  url: string;
}) {
  const [y, m, d] = opts.date.split("-").map(Number);
  const day = new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const signs = "🔍".repeat(Math.min(opts.found, opts.need)) + "⬜".repeat(Math.max(0, opts.need - opts.found));
  const lines = [
    `${SITE.name} daily challenge · ${day}`,
    `${opts.verdictCorrect ? "✅" : "❌"} verdict · ${signs} signs`,
    `${opts.score}/100${opts.streak > 1 ? ` · 🔥 ${opts.streak}-day streak` : ""}`,
    `Can you beat me? ${opts.url}`,
  ];
  return lines.join("\n");
}
