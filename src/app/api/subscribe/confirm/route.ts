import { db, type SubscriberDoc } from "../../../../server/db";
import { features } from "../../../../server/env";

/** The link in the confirmation email. Turns the subscription on, then shows the reminders page. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") ?? "";
  let status = "invalid";
  if (features.db && /^[\w-]{20,64}$/.test(token)) {
    const res = await (await db())
      .collection<SubscriberDoc>("subscribers")
      .updateOne({ token, status: { $in: ["pending", "active"] } }, { $set: { status: "active", confirmedAt: new Date() } });
    if (res.matchedCount) status = "confirmed";
  }
  return Response.redirect(new URL(`/reminders?status=${status}`, url), 303);
}
