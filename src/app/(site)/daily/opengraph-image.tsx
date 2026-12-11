import { OG_SIZE, ogImage } from "../../../lib/og";

export const alt = "Today's scam challenge: one message, real or scam?";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ kicker: "Daily challenge", title: "One message. Real or scam? Find 3 warning signs." });
}
