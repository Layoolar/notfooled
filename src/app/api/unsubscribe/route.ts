import { db, type SubscriberDoc } from "../../../server/db";
import { features } from "../../../server/env";

/**
 * Unsubscribe. Two callers:
 * - mail apps' one-click unsubscribe (POST with "List-Unsubscribe=One-Click"), which expects a plain 200;
 * - the button on our /unsubscribe page (a form POST), which gets sent back to the reminders page.
 * A GET never unsubscribes, because email security scanners open links automatically.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  let token = url.searchParams.get("token") ?? "";
  const form = await req.formData().catch(() => null);
  if (!token && form) token = String(form.get("token") ?? "");
  const oneClick = form?.get("List-Unsubscribe") === "One-Click";

  let ok = false;
  if (features.db && /^[\w-]{20,64}$/.test(token)) {
    const res = await (await db())
      .collection<SubscriberDoc>("subscribers")
      .updateOne({ token }, { $set: { status: "unsubscribed", unsubscribedAt: new Date() } });
    ok = res.matchedCount > 0;
  }
  if (oneClick) return new Response(ok ? "Unsubscribed" : "Not found", { status: ok ? 200 : 404 });
  return Response.redirect(new URL(`/reminders?status=${ok ? "unsubscribed" : "invalid"}`, url), 303);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  return Response.redirect(new URL(`/unsubscribe?token=${encodeURIComponent(url.searchParams.get("token") ?? "")}`, url), 303);
}
