// Mirrors the format documented in content/README.md.

export type Target = "sender_name" | "sender_address" | "subject" | "body" | "link" | "attachment";

export interface Sign {
  target: Target;
  match?: string;
  type: string;
  text: string;
}

export interface Link {
  label: string;
  url: string;
}

export interface FollowUpOption {
  text: string;
  correct: boolean;
  feedback: string;
}

/**
 * Where a scenario comes from.
 * - synthetic: written for training to show a known scam pattern
 * - adapted: closely based on a scam reported by an official source, with names, links and numbers changed
 * - real: actual text from a public source, with personal details removed
 */
export type Origin = "synthetic" | "adapted" | "real";

export interface Scenario {
  id: string;
  title: string;
  category: string;
  channel: "email" | "sms" | "whatsapp";
  difficulty: "beginner" | "intermediate" | "advanced";
  is_scam: boolean;
  /** Key into content/brands.json. Scams set it too, because scammers copy branding. */
  brand?: string;
  abuses_real_service?: boolean;
  context: string | null;
  sender_name: string;
  sender_address: string;
  subject: string | null;
  received_at: string;
  body: string;
  links: Link[];
  attachments?: { filename: string }[];
  red_flags: Sign[];
  safe_signs: Sign[];
  explanation: string;
  correct_action: string;
  follow_up: { question: string; options: FollowUpOption[] };
  origin: Origin;
  origin_note?: string;
  source_url?: string;
  license: string;
  last_reviewed: string;
}

export type Answer = "legit" | "scam" | "unsure";

/** A sign with its display number, used to link highlights in the message to the list below it. */
export interface NumberedSign extends Sign {
  n: number;
  tone: "red" | "green";
}
