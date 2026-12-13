"use client";

import { useEffect, useState } from "react";
import { get, type CrowdStats as Stats } from "../lib/api";
import { useFeatures } from "../lib/features";

/** "X% of players got this right", once enough people have answered. Shows nothing otherwise. */
export function CrowdStats({ id, isScam }: { id: string; isScam: boolean }) {
  const { db } = useFeatures();
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    if (!db) return;
    let live = true;
    get<Stats>(`/api/stats/${id}`).then((s) => live && setStats(s));
    return () => {
      live = false;
    };
  }, [db, id]);

  if (stats?.correct === undefined) return null;
  const fooled = isScam ? stats.legit : stats.scam;
  return (
    <p className="rounded-xl bg-white px-4 py-3 text-sm text-slate-700 ring-1 ring-slate-200">
      <span className="font-semibold text-slate-900">{stats.correct}%</span> of {stats.n.toLocaleString("en-US")} players got
      this one right.
      {fooled !== undefined && fooled >= 25 && (
        <> {fooled}% thought it was {isScam ? "real" : "a scam"}.</>
      )}
    </p>
  );
}
