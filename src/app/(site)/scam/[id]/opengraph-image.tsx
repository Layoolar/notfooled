import { OG_SIZE, ogImage } from "../../../../lib/og";
import { getScenario, getScenarios } from "../../../../lib/content";

export const alt = "A practice message: is it real or a scam?";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getScenarios().map((s) => ({ id: s.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const s = getScenario((await params).id)!;
  // First ~120 characters of the message, with link markers removed. Never the answer.
  const body = s.body.replace(/\[\[(.+?)\]\]/g, "$1").replace(/\s+/g, " ").trim();
  const text = body.length > 120 ? `${body.slice(0, 117).trimEnd()}…` : body;
  return ogImage({
    kicker: s.channel === "email" ? "Real email or scam?" : "Real text or scam?",
    title: "Would you fall for this?",
    card: { kind: s.channel === "email" ? "Email" : "Text", from: s.sender_name, text: s.subject ? `${s.subject}: ${text}` : text },
  });
}
