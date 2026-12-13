import { db, type StatsDoc } from "../../../../server/db";
import { env, features } from "../../../../server/env";
import { json } from "../../../../server/security";

const pct = (part: number, whole: number) => Math.round((100 * part) / whole);

/**
 * "% of people" for one scenario. Cached by the CDN for an hour, so the database is read at most
 * about once an hour per scenario, however many people look.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!features.db) return json({ enabled: false }, 503);
  const { id } = await params;
  if (!/^[a-z0-9-]{1,40}$/.test(id)) return json({ error: "Bad id" }, 400);
  const s = await (await db()).collection<StatsDoc>("stats").findOne({ _id: id });
  const n = s?.n ?? 0;
  const body =
    s && n >= env.statsMinAnswers
      ? { n, correct: pct(s.correct ?? 0, n), scam: pct(s.scam ?? 0, n), legit: pct(s.legit ?? 0, n), unsure: pct(s.unsure ?? 0, n) }
      : { n };
  return json(body, 200, { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" });
}
