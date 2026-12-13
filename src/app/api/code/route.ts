import { guard } from "../../../server/guard";
import { createCode } from "../../../server/codes";
import { sendEmail } from "../../../server/email";
import { codeEmail } from "../../../server/emails";
import { hmac, json, normalizeEmail, rateLimit, readJson } from "../../../server/security";

const PURPOSES = { backup: "save or restore your progress" } as const;

/** Emails a 6-digit code. Limited per visitor and per address, so the form can't be used to flood anyone's inbox. */
export async function POST(req: Request) {
  const blocked = await guard(req, { need: "email", limit: ["code-ip", 10, 3600] });
  if (blocked) return blocked;
  const body = await readJson<{ email?: unknown; purpose?: unknown }>(req);
  const email = normalizeEmail(body?.email);
  const purpose = body?.purpose === "backup" ? "backup" : null;
  if (!email || !purpose) return json({ error: "Please enter a valid email address." }, 400);
  if (!(await rateLimit(`code-email:${hmac(email).slice(0, 32)}`, 3, 3600)))
    return json({ error: "We've sent several codes to this address. Please wait an hour and try again." }, 429);

  const code = await createCode(email, purpose);
  const sent = await sendEmail({ to: email, kind: "code", ...codeEmail(code, PURPOSES[purpose]) });
  if (!sent.ok) return json({ error: "We couldn't send the email right now. Please try again later." }, 503);
  return json({ ok: true });
}
