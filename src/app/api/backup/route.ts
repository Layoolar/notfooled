import { db, type BackupDoc } from "../../../server/db";
import { guard } from "../../../server/guard";
import { checkCode } from "../../../server/codes";
import { hmac, json, normalizeEmail, readJson } from "../../../server/security";

const MAX_BYTES = 200_000;

/**
 * Save or restore progress, after checking the emailed code. Backups are stored under a keyed
 * hash of the email address, never the address itself.
 */
export async function POST(req: Request) {
  const blocked = await guard(req, { need: "email", limit: ["backup", 20, 3600] });
  if (blocked) return blocked;
  const body = await readJson<{ email?: unknown; code?: unknown; action?: unknown; progress?: unknown }>(req, MAX_BYTES + 2_000);
  const email = normalizeEmail(body?.email);
  const code = typeof body?.code === "string" ? body.code.trim() : "";
  const action = body?.action;
  if (!email || (action !== "save" && action !== "restore")) return json({ error: "Bad request" }, 400);
  if (action === "save" && (!body?.progress || typeof body.progress !== "object"))
    return json({ error: "Nothing to save" }, 400);

  if (!(await checkCode(email, "backup", code)))
    return json({ error: "That code isn't right, or it has expired. Request a new one." }, 401);

  const backups = (await db()).collection<BackupDoc>("backups");
  const _id = hmac(email);
  if (action === "save") {
    await backups.replaceOne({ _id }, { progress: body!.progress, updatedAt: new Date() }, { upsert: true });
    return json({ ok: true });
  }
  const doc = await backups.findOne({ _id });
  if (!doc) return json({ error: "There's no saved progress for this email yet." }, 404);
  return json({ ok: true, progress: doc.progress, updatedAt: doc.updatedAt });
}
