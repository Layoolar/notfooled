"use client";

import { useEffect, useState } from "react";
import type { Answer } from "../types";
import { addDays, localDate } from "./dates";

/** A practice session in progress (or just finished). */
export interface Session {
  ids: string[];
  index: number;
  answers: Record<string, Answer>;
  /** Sign numbers the learner found by tapping, per scenario. Missing = find step not done (or skipped). */
  found?: Record<string, number[]>;
}

export interface DailyResult {
  id: string;
  answer: Answer;
  /** Numbers of the signs found by tapping. */
  foundNs: number[];
  score: number;
  verdictCorrect: boolean;
  found: number;
  need: number;
  timed: boolean;
  bonus: boolean;
}

export interface DailyState {
  /** Local date (YYYY-MM-DD) → result. */
  history: Record<string, DailyResult>;
  lastDate: string | null;
  streak: number;
  best: number;
}

export interface Settings {
  /** After answering, ask the learner to tap the warning signs before showing them. */
  findMode: boolean;
  /** Daily challenge: 30-second timer for a bonus. Off by default so nobody feels rushed. */
  timed: boolean;
}

/** A family or class group this device has joined. The token is this device's key for the group. */
export interface GroupLink {
  code: string;
  name: string;
  memberId: string;
  token: string;
}

export interface Progress {
  /** Finished sessions, oldest first. */
  sessions: { date: string; correct: number; total: number }[];
  /** Lifetime stats per scenario, used to show unseen messages first. */
  scenarios: Record<string, { seen: number; correct: number }>;
  /** The session in progress, so a refresh or app switch doesn't lose it. */
  current: Session | null;
  /** The last finished session, shown on /results. */
  lastFinished: Session | null;
  /** Per red flag type: how often it was found or missed in the find step. */
  flagStats: Record<string, { found: number; missed: number }>;
  daily: DailyState;
  settings: Settings;
  groups: GroupLink[];
}

const KEY = "phish-detect:v1";

export const EMPTY_PROGRESS: Progress = {
  sessions: [],
  scenarios: {},
  current: null,
  lastFinished: null,
  flagStats: {},
  daily: { history: {}, lastDate: null, streak: 0, best: 0 },
  settings: { findMode: true, timed: false },
  groups: [],
};

function dropUnknown(s: Session | null, knownIds?: Set<string>): Session | null {
  if (!s || !knownIds) return s;
  const ids = s.ids.filter((id) => knownIds.has(id));
  return ids.length ? { ...s, ids, index: Math.min(s.index, ids.length - 1) } : null;
}

/** Loads saved progress. `knownIds` drops scenarios that no longer exist from saved sessions. */
export function loadProgress(knownIds?: Set<string>): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY_PROGRESS;
    const saved = JSON.parse(raw) as Partial<Progress>;
    return {
      ...EMPTY_PROGRESS,
      ...saved,
      daily: { ...EMPTY_PROGRESS.daily, ...saved.daily },
      settings: { ...EMPTY_PROGRESS.settings, ...saved.settings },
      groups: Array.isArray(saved.groups) ? saved.groups : [],
      current: dropUnknown(saved.current ?? null, knownIds),
      lastFinished: dropUnknown(saved.lastFinished ?? null, knownIds),
    };
  } catch {
    return EMPTY_PROGRESS; // Private browsing or corrupted data: start fresh.
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage full or blocked (e.g. inside some iframes): progress just won't persist.
  }
}

/**
 * Progress from localStorage. It is null until the page has mounted, so the server render and the
 * first client render match; show a placeholder until then.
 */
export function useProgress(knownIds?: Set<string>) {
  const [progress, setProgress] = useState<Progress | null>(null);
  useEffect(() => {
    setProgress(loadProgress(knownIds));
    // knownIds is fixed for the page's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (progress) saveProgress(progress);
  }, [progress]);

  /** Like setProgress, but ignores updates before loading finishes. */
  const update = (fn: (p: Progress) => Progress) => setProgress((p) => (p ? fn(p) : p));
  return [progress, update] as const;
}

export { localDate, addDays } from "./dates";

/** The streak to show today: it only counts if the last play was today or yesterday. */
export function currentStreak(daily: DailyState, today = localDate()) {
  if (!daily.lastDate) return 0;
  return daily.lastDate === today || daily.lastDate === addDays(today, -1) ? daily.streak : 0;
}

/** Records today's daily result and updates the streak. Playing twice on one day changes nothing. */
export function recordDaily(p: Progress, date: string, result: DailyResult): Progress {
  if (p.daily.history[date]) return p;
  const streak = p.daily.lastDate === addDays(date, -1) ? p.daily.streak + 1 : 1;
  return {
    ...p,
    daily: {
      history: { ...p.daily.history, [date]: result },
      lastDate: date,
      streak,
      best: Math.max(p.daily.best, streak),
    },
  };
}

/** Adds found/missed counts for the red flags of one scenario's find step. */
export function recordFlags(
  stats: Progress["flagStats"],
  flags: { type: string; found: boolean }[],
): Progress["flagStats"] {
  const next = { ...stats };
  for (const f of flags) {
    const s = next[f.type] ?? { found: 0, missed: 0 };
    next[f.type] = f.found ? { ...s, found: s.found + 1 } : { ...s, missed: s.missed + 1 };
  }
  return next;
}
