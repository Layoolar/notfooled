// The emails we send. Plain wording on purpose: emails about scams naturally use words spam
// filters watch for ("verify", "account", "suspended"), so we keep them calm, short, mostly text,
// with one link to our own site and no images.
import { SITE, absoluteUrl } from "../site";
import { env } from "./env";
import { FLAG_TIPS } from "../lib/labels";

interface Built {
  subject: string;
  text: string;
  html: string;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Paragraphs → simple HTML. `[[url]]` becomes a link showing its own address, so readers can see where it goes. */
function html(paragraphs: string[], footer: string[]) {
  const p = (t: string) =>
    `<p style="margin:0 0 16px">${esc(t).replace(/\[\[(.+?)\]\]/g, (_, u) => `<a href="${u}" style="color:#4338ca">${u}</a>`).replace(/\n/g, "<br>")}</p>`;
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;color:#0f172a">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:24px">
<p style="margin:0 0 16px;font-weight:700;color:#4338ca">${esc(SITE.name)}</p>
${paragraphs.map(p).join("\n")}
</div>
<div style="max-width:560px;margin:16px auto 0;font-size:12px;color:#64748b">${footer.map(p).join("\n")}</div>
</body></html>`;
}

const text = (paragraphs: string[], footer: string[]) =>
  [...paragraphs, "—", ...footer].join("\n\n").replace(/\[\[(.+?)\]\]/g, "$1");

function listFooter(unsubscribeUrl: string) {
  return [
    `You're getting this because you asked for reminders at ${SITE.url.replace(/^https?:\/\//, "")}. To stop them, unsubscribe here: [[${unsubscribeUrl}]]`,
    `${SITE.name}${env.postalAddress ? ` · ${env.postalAddress}` : ""}`,
  ];
}

export function codeEmail(code: string, purpose: string): Built {
  const body = [
    `Your ${SITE.name} code is ${code}`,
    `Enter it on the page where you asked for it, to ${purpose}. It works for 10 minutes.`,
    `Practice tip: this is the only way a code should ever be used. Nobody from ${SITE.name}, your bank or any company will ever call, text or email to ask you for a code.`,
    `If you didn't ask for this, you can ignore it.`,
  ];
  const footer = [`${SITE.name} · free scam-spotting practice`];
  return { subject: `Your ${SITE.name} code: ${code}`, text: text(body, footer), html: html(body, footer) };
}

export function confirmEmail(confirmUrl: string, wants: { daily: boolean; weekly: boolean }): Built {
  const what =
    wants.daily && wants.weekly
      ? "a short daily reminder for the challenge, and a weekly roundup"
      : wants.daily
        ? "a short daily reminder for the challenge"
        : "a weekly roundup of scams to watch for";
  const body = [
    `Hi,`,
    `Please confirm that you'd like ${what} from ${SITE.name}.`,
    `Confirm here: [[${confirmUrl}]]`,
    `If you didn't sign up, ignore this email and you won't hear from us again.`,
  ];
  const footer = [`${SITE.name}${env.postalAddress ? ` · ${env.postalAddress}` : ""}`];
  return { subject: `Please confirm your ${SITE.name} reminders`, text: text(body, footer), html: html(body, footer) };
}

/** Same tip for everyone on a given date. */
function tipFor(date: string) {
  const tips = Object.values(FLAG_TIPS);
  let h = 0;
  for (const c of date) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return tips[h % tips.length];
}

export function dailyReminderEmail(date: string, unsubscribeUrl: string): Built {
  const tip = tipFor(date);
  const body = [
    `Today's challenge is ready: one message, real or not? Then find the signs. It takes about a minute.`,
    `Open ${SITE.url.replace(/^https?:\/\//, "")}/daily in your browser, or use this link: [[${absoluteUrl("/daily")}]]`,
    `Today's tip: ${tip.name}. ${tip.tip}`,
  ];
  return {
    subject: `Today's ${SITE.name} challenge is ready`,
    text: text(body, listFooter(unsubscribeUrl)),
    html: html(body, listFooter(unsubscribeUrl)),
  };
}

export interface WeeklyItem {
  title: string;
  url: string;
  /** Share of players who got it right, if known. */
  pct?: number;
}

export function weeklyEmail(items: WeeklyItem[], unsubscribeUrl: string): Built {
  const hardest = items.filter((i) => i.pct !== undefined).sort((a, b) => a.pct! - b.pct!)[0];
  const body = [
    `Here's your weekly roundup from ${SITE.name}.`,
    ...(hardest
      ? [`The one that fooled the most people this week: "${hardest.title}". Only ${hardest.pct}% got it right. Try it: [[${hardest.url}]]`]
      : []),
    `This week's daily messages:\n${items.map((i) => `• ${i.title}${i.pct !== undefined ? ` (${i.pct}% got it right)` : ""}`).join("\n")}`,
    `Want more practice? [[${absoluteUrl("/practice")}]]`,
    `If you ever think you've been scammed, here's what to do right away: [[${absoluteUrl("/what-now")}]]`,
  ];
  return {
    subject: `This week's scams to watch for`,
    text: text(body, listFooter(unsubscribeUrl)),
    html: html(body, listFooter(unsubscribeUrl)),
  };
}
