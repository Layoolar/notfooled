import { db, type SubscriberDoc } from "./db";
import { env } from "./env";
import { closeEmail, sendEmail } from "./email";
import { safeEqual } from "./security";
import { absoluteUrl } from "../site";

/** Vercel sends "Authorization: Bearer <CRON_SECRET>" with scheduled requests. Anyone else is turned away. */
export function cronAuthorized(req: Request) {
  const got = req.headers.get("authorization") ?? "";
  return !!env.cronSecret && safeEqual(got, `Bearer ${env.cronSecret}`);
}

export const utcToday = () => new Date().toISOString().slice(0, 10);

const unsubscribeLinks = (token: string) => ({
  /** Shown in the email: opens a page with a button (scanners that open links can't unsubscribe people). */
  page: absoluteUrl(`/unsubscribe?token=${token}`),
  /** In the List-Unsubscribe header, for the mail app's own unsubscribe button. */
  oneClick: absoluteUrl(`/api/unsubscribe?token=${token}`),
});

/**
 * Sends one email to each subscriber matching `filter`, at most `limit`, within `budgetMs`.
 * Each subscriber is marked first (field = stamp), so a repeated run the same day never emails anyone twice.
 * Stops early when the daily email cap is reached.
 */
export async function sendToSubscribers(opts: {
  filter: Record<string, unknown>;
  field: "lastDailySent" | "lastWeeklySent";
  stamp: string;
  limit: number;
  budgetMs: number;
  build: (unsubscribePage: string) => { subject: string; text: string; html: string };
  kind: "reminder" | "weekly";
}) {
  const subs = (await db()).collection<SubscriberDoc>("subscribers");
  const start = Date.now();
  let sent = 0, failed = 0, capped = false;
  if (opts.limit <= 0) return { sent, failed, capped: true };

  const list = await subs
    .find({ ...opts.filter, status: "active", [opts.field]: { $ne: opts.stamp } }, { projection: { _id: 1, token: 1 } })
    .limit(opts.limit)
    .toArray();

  const queue = [...list];
  const worker = async () => {
    for (let s = queue.shift(); s && !capped && Date.now() - start < opts.budgetMs; s = queue.shift()) {
      const claimed = await subs.updateOne({ _id: s._id, [opts.field]: { $ne: opts.stamp } }, { $set: { [opts.field]: opts.stamp } });
      if (!claimed.modifiedCount) continue;
      const links = unsubscribeLinks(s.token);
      const res = await sendEmail({ to: s._id, kind: opts.kind, unsubscribeUrl: links.oneClick, ...opts.build(links.page) });
      if (res.ok) sent++;
      else {
        failed++;
        await subs.updateOne({ _id: s._id }, { $unset: { [opts.field]: "" } }); // try again next run
        if (res.reason !== "failed") capped = true;
      }
    }
  };
  // A few at a time: fast enough for a few hundred emails in a minute, gentle on the mail servers.
  await Promise.all(Array.from({ length: 3 }, worker));
  closeEmail();
  return { sent, failed, capped, waiting: queue.length };
}
