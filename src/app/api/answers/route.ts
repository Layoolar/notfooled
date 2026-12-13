import type { AnyBulkWriteOperation } from "mongodb";
import { db, type DailyDoc, type StatsDoc } from "../../../server/db";
import { guard } from "../../../server/guard";
import { json, readJson } from "../../../server/security";
import { getDailySchedule, getScenarios } from "../../../lib/content";
import { dailyFor } from "../../../lib/daily";
import { addDays } from "../../../lib/dates";
import type { Answer } from "../../../types";

const ANSWERS: Answer[] = ["legit", "scam", "unsure"];

/**
 * Anonymous answer counts. One request per finished session (up to 10 answers) or per daily
 * challenge. Only counters are updated, so storage doesn't grow with each answer.
 */
export async function POST(req: Request) {
  const blocked = await guard(req, { need: "db", limit: ["answers", 40, 3600] });
  if (blocked) return blocked;
  const body = await readJson<{
    kind?: string;
    items?: { id?: unknown; answer?: unknown }[];
    date?: unknown;
    id?: unknown;
    answer?: unknown;
    score?: unknown;
  }>(req);
  if (!body) return json({ error: "Bad request" }, 400);

  const byId = new Map(getScenarios().map((s) => [s.id, s]));
  const d = await db();

  if (body.kind === "session") {
    const items = Array.isArray(body.items) ? body.items.slice(0, 10) : [];
    const ops: AnyBulkWriteOperation<StatsDoc>[] = [];
    const seen = new Set<string>();
    for (const it of items) {
      const s = typeof it.id === "string" ? byId.get(it.id) : undefined;
      const a = ANSWERS.find((x) => x === it.answer);
      if (!s || !a || seen.has(s.id)) continue;
      seen.add(s.id);
      const correct = a !== "unsure" && (a === "scam") === s.is_scam;
      ops.push({
        updateOne: {
          filter: { _id: s.id },
          update: { $inc: { n: 1, [a]: 1, correct: correct ? 1 : 0 } },
          upsert: true,
        },
      });
    }
    if (!ops.length) return json({ error: "No valid answers" }, 400);
    await d.collection<StatsDoc>("stats").bulkWrite(ops, { ordered: false });
    return json({ ok: true, counted: ops.length });
  }

  if (body.kind === "daily") {
    const date = typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : null;
    const a = ANSWERS.find((x) => x === body.answer);
    const score = typeof body.score === "number" && Number.isInteger(body.score) && body.score >= 0 && body.score <= 100 && body.score % 10 === 0 ? body.score : null;
    const today = new Date().toISOString().slice(0, 10);
    // Learners use their local date, which can be a day either side of the server's.
    if (!date || !a || score === null || date < addDays(today, -1) || date > addDays(today, 1))
      return json({ error: "Bad request" }, 400);
    const s = dailyFor(date, getDailySchedule(), getScenarios());
    if (body.id !== s.id) return json({ error: "Not today's message" }, 400);
    const correct = a !== "unsure" && (a === "scam") === s.is_scam;
    await Promise.all([
      d.collection<DailyDoc>("daily").updateOne(
        { _id: date },
        { $inc: { plays: 1, verdictCorrect: correct ? 1 : 0, [`scores.${score}`]: 1 }, $setOnInsert: { id: s.id } },
        { upsert: true },
      ),
      d.collection<StatsDoc>("stats").updateOne(
        { _id: s.id },
        { $inc: { n: 1, [a]: 1, correct: correct ? 1 : 0 } },
        { upsert: true },
      ),
    ]);
    return json({ ok: true });
  }

  return json({ error: "Bad request" }, 400);
}
