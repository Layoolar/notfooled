import { db, type DailyDoc, type SubscriberDoc } from "../../../../server/db";
import { env, features } from "../../../../server/env";
import { remindersLeftToday } from "../../../../server/email";
import { weeklyEmail, type WeeklyItem } from "../../../../server/emails";
import { cronAuthorized, sendToSubscribers, utcToday } from "../../../../server/cron";
import { json } from "../../../../server/security";
import { getDailySchedule, getScenarios } from "../../../../lib/content";
import { dailyFor } from "../../../../lib/daily";
import { addDays } from "../../../../lib/dates";
import { absoluteUrl } from "../../../../site";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Runs once a day (vercel.json, 01:00 UTC = evening in the US).
 * Every day: tidies up sign-ups nobody confirmed. On Mondays (Sunday evening in the US): the weekly roundup.
 */
export async function GET(req: Request) {
  if (!cronAuthorized(req)) return json({ error: "Unauthorized" }, 401);
  if (!features.db) return json({ ok: true, skipped: "database not configured" });
  const database = await db();
  const subs = database.collection<SubscriberDoc>("subscribers");
  const cleaned = await subs.deleteMany({ status: "pending", createdAt: { $lt: new Date(Date.now() - 7 * 86_400_000) } });

  const today = utcToday();
  const force = new URL(req.url).searchParams.get("weekly") === "1";
  if (!features.reminders || (new Date().getUTCDay() !== 1 && !force))
    return json({ ok: true, cleaned: cleaned.deletedCount, weekly: "not today" });

  // The past week's daily messages, with how many people got each right.
  const dates = Array.from({ length: 7 }, (_, i) => addDays(today, -7 + i));
  const schedule = getDailySchedule();
  const all = getScenarios();
  const docs = new Map(
    (await database.collection<DailyDoc>("daily").find({ _id: { $in: dates } }).toArray()).map((d) => [d._id, d]),
  );
  const seen = new Set<string>();
  const items: WeeklyItem[] = [];
  for (const d of dates) {
    const s = dailyFor(d, schedule, all);
    if (seen.has(s.id)) continue;
    seen.add(s.id);
    const doc = docs.get(d);
    items.push({
      title: s.title,
      url: absoluteUrl(`/scam/${s.id}`),
      pct: doc && doc.plays >= env.statsMinAnswers ? Math.round((100 * doc.verdictCorrect) / doc.plays) : undefined,
    });
  }

  const result = await sendToSubscribers({
    filter: { weekly: true },
    field: "lastWeeklySent",
    stamp: today,
    limit: Math.min(env.reminderBatch, await remindersLeftToday()),
    budgetMs: 45_000,
    build: (unsub) => weeklyEmail(items, unsub),
    kind: "weekly",
  });
  console.info("[cron:evening]", today, result);
  return json({ ok: true, cleaned: cleaned.deletedCount, date: today, ...result });
}
