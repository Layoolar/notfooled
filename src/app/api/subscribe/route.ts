import { db, type SubscriberDoc } from "../../../server/db";
import { guard } from "../../../server/guard";
import { sendEmail } from "../../../server/email";
import { confirmEmail } from "../../../server/emails";
import { hmac, json, normalizeEmail, randomToken, rateLimit, readJson } from "../../../server/security";
import { absoluteUrl } from "../../../site";

/**
 * Sign up for reminders. Sends a confirmation email first (double opt-in), so nobody can sign up
 * someone else. The reply is the same whether or not the address was already signed up.
 */
export async function POST(req: Request) {
  const blocked = await guard(req, { need: "reminders", limit: ["subscribe", 5, 3600] });
  if (blocked) return blocked;
  const body = await readJson<{ email?: unknown; daily?: unknown; weekly?: unknown }>(req);
  const email = normalizeEmail(body?.email);
  const daily = body?.daily === true;
  const weekly = body?.weekly === true;
  if (!email) return json({ error: "Please enter a valid email address." }, 400);
  if (!daily && !weekly) return json({ error: "Choose at least one kind of reminder." }, 400);

  const done = json({ ok: true, message: "Check your inbox for a confirmation email. It may take a minute." });
  // At most 3 confirmation emails a day to one address.
  if (!(await rateLimit(`subscribe-email:${hmac(email).slice(0, 32)}`, 3, 86_400))) return done;

  const subs = (await db()).collection<SubscriberDoc>("subscribers");
  const existing = await subs.findOne({ _id: email });
  if (existing?.status === "active") return done; // already subscribed: don't change anything or say so

  const token = randomToken();
  await subs.updateOne(
    { _id: email },
    { $set: { status: "pending", daily, weekly, token }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true },
  );
  const mail = confirmEmail(absoluteUrl(`/api/subscribe/confirm?token=${token}`), { daily, weekly });
  const sent = await sendEmail({ to: email, kind: "confirm", ...mail });
  if (!sent.ok) return json({ error: "We couldn't send the email right now. Please try again later." }, 503);
  return done;
}
