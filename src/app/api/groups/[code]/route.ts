import { guard } from "../../../../server/guard";
import { authMember, cleanName, joinGroup, leaveGroup, normalizeCode, recordResult, summary } from "../../../../server/groups";
import { json, readJson } from "../../../../server/security";
import { addDays } from "../../../../lib/dates";

type Body = { action?: unknown; memberId?: unknown; token?: unknown; memberName?: unknown; date?: unknown; score?: unknown };

/**
 * One group: join, view, post a daily score, or leave. Everything except joining needs this
 * device's member id and key, so only members can see who's in a group.
 */
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const blocked = await guard(req, { need: "db", limit: ["group", 120, 3600] });
  if (blocked) return blocked;
  const code = normalizeCode((await params).code);
  const body = await readJson<Body>(req);
  if (!code || !body) return json({ error: "Bad request" }, 400);

  const serverToday = new Date().toISOString().slice(0, 10);
  const date =
    typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) && body.date >= addDays(serverToday, -1) && body.date <= addDays(serverToday, 1)
      ? body.date
      : serverToday;

  if (body.action === "join") {
    const name = cleanName(body.memberName, 30);
    if (!name) return json({ error: "Please enter your name." }, 400);
    const res = await joinGroup(code, name);
    if ("error" in res)
      return json({ error: res.error === "full" ? "This group is full." : "We couldn't find a group with that code." }, res.error === "full" ? 409 : 404);
    return json({ ok: true, ...res });
  }

  const auth = await authMember(code, body.memberId, body.token);
  if (!auth) return json({ error: "You're not in this group (or it has expired)." }, 403);

  if (body.action === "view") return json({ ok: true, group: summary(auth.group, auth.member.id, date) });

  if (body.action === "result") {
    const score = body.score;
    if (typeof score !== "number" || !Number.isInteger(score) || score < 0 || score > 100) return json({ error: "Bad score" }, 400);
    await recordResult(auth.group, auth.member, date, score);
    return json({ ok: true });
  }

  if (body.action === "leave") {
    await leaveGroup(auth.group, auth.member.id);
    return json({ ok: true });
  }

  return json({ error: "Bad request" }, 400);
}
