import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { db } from "./db";
import { env } from "./env";

/** Keyed hash, so stored emails, IPs and codes can't be reversed or looked up without our secret. */
export function hmac(value: string) {
  if (!env.tokenSecret) throw new Error("TOKEN_SECRET is not set");
  return createHmac("sha256", env.tokenSecret).update(value).digest("hex");
}

export const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Random URL-safe token for links (confirm, unsubscribe) and device keys. */
export const randomToken = (bytes = 24) => randomBytes(bytes).toString("base64url");

/** 6-digit code. */
export const randomCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const e = raw.trim().toLowerCase();
  // Deliberately simple: one @, something on both sides, a dot in the domain, no spaces.
  return e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : null;
}

/** The visitor's IP, hashed. Used only as a rate-limit key that expires within the hour; never stored raw. */
export function clientKey(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  return hmac(`ip:${ip}`).slice(0, 32);
}

/**
 * Fixed-window rate limit stored in MongoDB. Returns false when the limit is reached.
 * The document deletes itself (TTL index) when the window ends.
 */
export async function rateLimit(key: string, limit: number, windowSec: number): Promise<boolean> {
  const d = await db();
  const windowStart = Math.floor(Date.now() / 1000 / windowSec) * windowSec;
  const _id = `${key}:${windowStart}`;
  const res = await d
    .collection<{ _id: string; n: number; expiresAt: Date }>("ratelimits")
    .findOneAndUpdate(
      { _id },
      { $inc: { n: 1 }, $setOnInsert: { expiresAt: new Date((windowStart + windowSec) * 1000) } },
      { upsert: true, returnDocument: "after" },
    );
  return (res?.n ?? 1) <= limit;
}

/** Only accept POSTs from our own pages (blocks other sites from using our forms). */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin fetches from some browsers, and server-to-server
  try {
    return new URL(origin).host === new URL(req.url).host || origin === process.env.NEXT_PUBLIC_SITE_URL;
  } catch {
    return false;
  }
}

/** JSON body with a size limit, or null. */
export async function readJson<T = Record<string, unknown>>(req: Request, maxBytes = 64_000): Promise<T | null> {
  try {
    const text = await req.text();
    if (text.length > maxBytes) return null;
    const v = JSON.parse(text);
    return v && typeof v === "object" ? (v as T) : null;
  } catch {
    return null;
  }
}

export const json = (body: unknown, status = 200, headers?: HeadersInit) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
