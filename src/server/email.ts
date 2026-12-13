import nodemailer, { type Transporter } from "nodemailer";
import { db } from "./db";
import { env, type SmtpProvider } from "./env";

/**
 * Sends email through our own mailboxes over SMTP: the primary provider first (e.g. Google
 * Workspace), then the fallback (e.g. Namecheap Private Email) if the primary fails or is at its cap.
 *
 * Every send is counted in MongoDB against:
 * - the overall daily cap (EMAIL_DAILY_CAP), part of which is kept for sign-in codes, and
 * - each provider's own daily or hourly cap, set below that provider's real limit.
 * Going over a provider's real limit can block or suspend the mailbox, so we stop well before it.
 */

export type EmailKind = "code" | "confirm" | "reminder" | "weekly";

export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
  html?: string;
  kind: EmailKind;
  /** For reminders: one-click unsubscribe (required by Gmail and Yahoo for bulk mail). */
  unsubscribeUrl?: string;
}

export type SendResult = { ok: true; provider: string } | { ok: false; reason: "disabled" | "cap" | "failed" };

/** Messages the "log" provider would have sent (development and tests only). */
const g = globalThis as unknown as { _outbox?: OutgoingEmail[]; _transports?: Map<string, Transporter> };
export const devOutbox = () => (g._outbox ??= []);

function transport(p: SmtpProvider): Transporter {
  g._transports ??= new Map();
  let t = g._transports.get(p.name);
  if (!t) {
    t = nodemailer.createTransport({
      host: p.host,
      port: p.port,
      secure: p.secure,
      auth: { user: p.user, pass: p.pass },
      pool: true,
      maxConnections: 2,
      maxMessages: 50,
      connectionTimeout: 10_000,
      socketTimeout: 20_000,
    });
    g._transports.set(p.name, t);
  }
  return t;
}

/** Close pooled SMTP connections (at the end of a scheduled run). */
export function closeEmail() {
  for (const t of g._transports?.values() ?? []) t.close();
  g._transports?.clear();
}

const day = (d = new Date()) => d.toISOString().slice(0, 10);
const hour = (d = new Date()) => d.toISOString().slice(0, 13);

type Counter = { _id: string; sent: number; expiresAt: Date };

/** Adds one to a counter unless it has reached `limit`. Returns false at the limit. */
async function reserve(id: string, limit: number, ttlHours: number): Promise<boolean> {
  if (limit <= 0) return true; // no cap
  const c = (await db()).collection<Counter>("email_counters");
  try {
    await c.updateOne(
      { _id: id, sent: { $lt: limit } },
      { $inc: { sent: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + ttlHours * 3_600_000) } },
      { upsert: true },
    );
    return true;
  } catch (e) {
    // The counter exists but is at the limit, so the filter didn't match and the insert clashed.
    if ((e as { code?: number }).code === 11000) return false;
    throw e;
  }
}

async function release(id: string, limit: number) {
  if (limit <= 0) return;
  await (await db()).collection<Counter>("email_counters").updateOne({ _id: id }, { $inc: { sent: -1 } });
}

/** How many emails are left today before reminders stop (codes can still use the reserve). */
export async function remindersLeftToday(): Promise<number> {
  const c = await (await db()).collection<Counter>("email_counters").findOne({ _id: `all:${day()}` });
  return Math.max(0, env.emailDailyCap - env.emailCodeReserve - (c?.sent ?? 0));
}

export async function sendEmail(msg: OutgoingEmail): Promise<SendResult> {
  const providers = env.emailProviders;
  if (!providers.length || !env.mongoUri) return { ok: false, reason: "disabled" };

  const overall = msg.kind === "code" || msg.kind === "confirm" ? env.emailDailyCap : env.emailDailyCap - env.emailCodeReserve;
  const allId = `all:${day()}`;
  if (!(await reserve(allId, overall, 48))) return { ok: false, reason: "cap" };

  const headers: Record<string, string> = {};
  if (msg.unsubscribeUrl) {
    headers["List-Unsubscribe"] = `<${msg.unsubscribeUrl}>`;
    headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
  }

  let capped = true;
  for (const p of providers) {
    const dayId = `day:${p.name}:${day()}`;
    const hourId = `hour:${p.name}:${hour()}`;
    if (!(await reserve(dayId, p.dailyCap, 48))) continue;
    if (!(await reserve(hourId, p.hourlyCap, 2))) {
      await release(dayId, p.dailyCap);
      continue;
    }
    capped = false;
    try {
      if (p.name === "log") {
        devOutbox().push(msg);
        console.info(`[email:log] to=${msg.to} subject="${msg.subject}"\n${msg.text}`);
      } else {
        await transport(p).sendMail({
          from: p.from,
          to: msg.to,
          replyTo: env.replyTo,
          subject: msg.subject,
          text: msg.text,
          html: msg.html,
          headers,
        });
      }
      return { ok: true, provider: p.name };
    } catch (e) {
      console.error(`[email] ${p.name} failed:`, (e as Error).message);
      await release(dayId, p.dailyCap);
      await release(hourId, p.hourlyCap);
      // try the next provider
    }
  }
  await release(allId, overall);
  return { ok: false, reason: capped ? "cap" : "failed" };
}
