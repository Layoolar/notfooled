import type { NumberedSign, Scenario } from "../types";

/** Channels the app can display. Scenarios in other channels are skipped until a view exists. */
export const SUPPORTED_CHANNELS = new Set(["email", "sms"]);

/** The signs to teach for a scenario: red flags for scams, safe signs for real messages, numbered from 1. */
export function signsFor(s: Scenario): NumberedSign[] {
  const tone = s.is_scam ? "red" : "green";
  const list = s.is_scam ? s.red_flags : s.safe_signs;
  return list.map((sign, i) => ({ ...sign, n: i + 1, tone }));
}

/** Signs that point at a specific spot in the message, so they can be found by tapping. */
export const locatable = (signs: NumberedSign[]) => signs.filter((s) => s.match);

export const channelName = (s: Pick<Scenario, "channel">) => (s.channel === "email" ? "email" : "text");

/** A short, answer-free teaser for a scenario, used in link previews and lists. */
export function teaser(s: Scenario) {
  const what = s.channel === "email" ? "An email" : "A text";
  return `${what} from "${s.sender_name}". Is it real or a scam? Look for the warning signs, then see how you could have known.`;
}
