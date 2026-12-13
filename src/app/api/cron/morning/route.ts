import { db } from "../../../../server/db";
import { env, features } from "../../../../server/env";
import { remindersLeftToday } from "../../../../server/email";
import { dailyReminderEmail } from "../../../../server/emails";
import { cronAuthorized, sendToSubscribers, utcToday } from "../../../../server/cron";
import { json } from "../../../../server/security";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Runs once a day (vercel.json, 13:00 UTC = morning in the US): emails today's challenge reminder.
 * Also keeps the free database from pausing for inactivity.
 */
export async function GET(req: Request) {
  if (!cronAuthorized(req)) return json({ error: "Unauthorized" }, 401);
  if (!features.db) return json({ ok: true, skipped: "database not configured" });
  await (await db()).command({ ping: 1 });
  if (!features.reminders) return json({ ok: true, skipped: "reminders not configured" });

  const today = utcToday();
  const result = await sendToSubscribers({
    filter: { daily: true },
    field: "lastDailySent",
    stamp: today,
    limit: Math.min(env.reminderBatch, await remindersLeftToday()),
    budgetMs: 45_000,
    build: (unsub) => dailyReminderEmail(today, unsub),
    kind: "reminder",
  });
  console.info("[cron:morning]", today, result);
  return json({ ok: true, date: today, ...result });
}
