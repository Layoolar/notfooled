import type { Answer, Scenario } from "../types";
import type { Progress } from "./progress";

export const SESSION_SIZE = 10;
/** Share of real (non-scam) messages per session, so people don't learn "everything is a scam". */
const LEGIT_SHARE = 0.3;

export const isCorrect = (s: Scenario, a: Answer) => a !== "unsure" && (a === "scam") === s.is_scam;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Least-seen first, random among equals. */
function leastSeen(list: Scenario[], stats: Progress["scenarios"]) {
  return shuffle(list).sort((x, y) => (stats[x.id]?.seen ?? 0) - (stats[y.id]?.seen ?? 0));
}

/** Picks a session: ~30% real messages, favoring ones the learner has seen least, in random order. */
export function pickSession(all: Scenario[], stats: Progress["scenarios"], size = SESSION_SIZE): string[] {
  const n = Math.min(size, all.length);
  const legit = leastSeen(all.filter((s) => !s.is_scam), stats);
  const scams = leastSeen(all.filter((s) => s.is_scam), stats);
  const wantLegit = Math.min(legit.length, Math.round(n * LEGIT_SHARE));
  const chosen = [...legit.slice(0, wantLegit), ...scams.slice(0, n - wantLegit)];
  // Not enough scams to fill the rest: top up with more real messages.
  if (chosen.length < n) chosen.push(...legit.slice(wantLegit, wantLegit + n - chosen.length));
  return shuffle(chosen).map((s) => s.id);
}
