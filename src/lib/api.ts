"use client";

// Small helpers for our own API. Every call is best-effort: if the server is down or the feature
// is off, the site keeps working from localStorage.
import type { Answer } from "../types";
import type { GroupLink } from "./progress";

export type ApiResult<T> = ({ ok: true } & T) | { ok: false; error: string; status: number };

export async function post<T = object>(path: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, status: res.status, error: data.error ?? "Something went wrong. Please try again." };
    return { ok: true, ...(data as T) };
  } catch {
    return { ok: false, status: 0, error: "Couldn't reach the server. Check your connection and try again." };
  }
}

export async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(path);
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

export const postSessionAnswers = (items: { id: string; answer: Answer }[]) =>
  items.length ? post("/api/answers", { kind: "session", items }) : null;

export const postDaily = (r: { date: string; id: string; answer: Answer; score: number }) =>
  post("/api/answers", { kind: "daily", ...r });

/** Sends today's daily score to each of the learner's groups. */
export const postGroupResults = (groups: GroupLink[], date: string, score: number) =>
  Promise.all(
    groups.map((g) =>
      post(`/api/groups/${g.code}`, { action: "result", memberId: g.memberId, token: g.token, date, score }),
    ),
  );

export interface CrowdStats {
  n: number;
  correct?: number;
  scam?: number;
  legit?: number;
  unsure?: number;
}

export interface DailyStats {
  plays: number;
  correct?: number;
  scores?: Record<string, number>;
}

/** Share of today's players who scored lower than `score`, or null if there aren't enough players yet. */
export function beatPercent(stats: DailyStats | null, score: number) {
  if (!stats?.scores || !stats.plays) return null;
  const lower = Object.entries(stats.scores).reduce((n, [s, c]) => n + (Number(s) < score ? c : 0), 0);
  return Math.round((100 * lower) / stats.plays);
}
