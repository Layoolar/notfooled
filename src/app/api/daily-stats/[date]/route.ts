import { db, type DailyDoc } from "../../../../server/db";
import { env, features } from "../../../../server/env";
import { json } from "../../../../server/security";

/** Today's results so far: number of players and the score spread (for "you beat X%"). Cached 10 minutes. */
export async function GET(_req: Request, { params }: { params: Promise<{ date: string }> }) {
  if (!features.db) return json({ enabled: false }, 503);
  const { date } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: "Bad date" }, 400);
  const doc = await (await db()).collection<DailyDoc>("daily").findOne({ _id: date });
  const plays = doc?.plays ?? 0;
  const body =
    doc && plays >= env.statsMinAnswers
      ? { plays, correct: Math.round((100 * doc.verdictCorrect) / plays), scores: doc.scores }
      : { plays };
  return json(body, 200, { "Cache-Control": "public, max-age=60, s-maxage=600, stale-while-revalidate=3600" });
}
