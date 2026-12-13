import { guard } from "../../../server/guard";
import { cleanName, createGroup } from "../../../server/groups";
import { json, readJson } from "../../../server/security";

/** Create a family or class group. Returns the join code and this device's member key. */
export async function POST(req: Request) {
  const blocked = await guard(req, { need: "db", limit: ["group-create", 5, 3600] });
  if (blocked) return blocked;
  const body = await readJson<{ name?: unknown; kind?: unknown; memberName?: unknown }>(req);
  const name = cleanName(body?.name, 40);
  const memberName = cleanName(body?.memberName, 30);
  const kind = body?.kind === "class" ? "class" : "family";
  if (!name || !memberName) return json({ error: "Please enter a group name and your name." }, 400);
  return json({ ok: true, ...(await createGroup(name, kind, memberName)) });
}
