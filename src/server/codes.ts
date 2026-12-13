import { db, type CodeDoc } from "./db";
import { hmac, randomCode, safeEqual } from "./security";

export type CodePurpose = "backup";

const MAX_TRIES = 5;

/** Creates (or replaces) a code for this email and purpose. Returns the plain code to email. */
export async function createCode(email: string, purpose: CodePurpose) {
  const code = randomCode();
  const _id = `${hmac(email)}:${purpose}`;
  await (await db())
    .collection<CodeDoc>("codes")
    .replaceOne({ _id }, { codeHash: hmac(`${_id}:${code}`), tries: 0, createdAt: new Date() }, { upsert: true });
  return code;
}

/**
 * Checks a code. A code works once, for 10 minutes (TTL index), and is thrown away after 5 wrong tries.
 */
export async function checkCode(email: string, purpose: CodePurpose, code: string): Promise<boolean> {
  if (!/^\d{6}$/.test(code)) return false;
  const _id = `${hmac(email)}:${purpose}`;
  const codes = (await db()).collection<CodeDoc>("codes");
  // Count the try first, so parallel guesses can't get around the limit.
  const doc = await codes.findOneAndUpdate({ _id, tries: { $lt: MAX_TRIES } }, { $inc: { tries: 1 } }, { returnDocument: "after" });
  if (!doc || Date.now() - doc.createdAt.getTime() > 10 * 60_000) return false;
  if (!safeEqual(doc.codeHash, hmac(`${_id}:${code}`))) return false;
  await codes.deleteOne({ _id });
  return true;
}
