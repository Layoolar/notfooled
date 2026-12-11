import { OG_SIZE, ogImage } from "../lib/og";

export const alt = "Can you spot a scam? Free practice with realistic texts and emails.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ kicker: "Practice texts & emails", title: "Can you spot a scam?" });
}
