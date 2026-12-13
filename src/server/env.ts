// Server-only settings, read from environment variables. See .env.example.
// Every feature that needs a database or email turns itself off when its settings are missing,
// so the site still works as a static site.

const str = (k: string) => process.env[k]?.trim() || undefined;
const num = (k: string, fallback: number) => {
  const v = Number(process.env[k]);
  return Number.isFinite(v) && v > 0 ? v : fallback;
};

export type ProviderName = "workspace" | "namecheap" | "log";

export interface SmtpProvider {
  name: ProviderName;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  /** Our own limits, set below each provider's real limit. 0 = no limit. */
  dailyCap: number;
  hourlyCap: number;
}

function provider(name: ProviderName | undefined): SmtpProvider | null {
  if (!name) return null;
  if (name === "log") {
    return { name, host: "", port: 0, secure: false, user: "", pass: "", from: str("EMAIL_FROM") ?? "Not Fooled <test@localhost>", dailyCap: 0, hourlyCap: 0 };
  }
  const P = name.toUpperCase();
  const user = str(`${P}_SMTP_USER`);
  const pass = str(`${P}_SMTP_PASS`);
  if (!user || !pass) return null;
  const defaults =
    name === "workspace"
      ? // Google Workspace: about 2,000 messages a day per user.
        { host: "smtp.gmail.com", dailyCap: 1800, hourlyCap: 0 }
      : // Namecheap Private Email: 500 an hour per mailbox on current plans.
        { host: "mail.privateemail.com", dailyCap: 0, hourlyCap: 450 };
  const port = num(`${P}_SMTP_PORT`, 465);
  return {
    name,
    host: str(`${P}_SMTP_HOST`) ?? defaults.host,
    port,
    secure: (str(`${P}_SMTP_SECURE`) ?? (port === 465 ? "true" : "false")) === "true",
    user,
    pass,
    // The From address must be the mailbox we sign in with (or an alias of it), or providers rewrite or reject it.
    from: str(`${P}_FROM`) ?? str("EMAIL_FROM") ?? user,
    dailyCap: num(`${P}_DAILY_CAP`, defaults.dailyCap),
    hourlyCap: num(`${P}_HOURLY_CAP`, defaults.hourlyCap),
  };
}

const asProvider = (v?: string) =>
  v === "workspace" || v === "namecheap" || v === "log" ? (v as ProviderName) : undefined;

export const env = {
  mongoUri: str("MONGODB_URI"),
  mongoDb: str("MONGODB_DB") ?? "notfooled",
  /** Secret for hashing emails, IPs and codes. Required for any database feature. */
  tokenSecret: str("TOKEN_SECRET"),
  cronSecret: str("CRON_SECRET"),
  emailProviders: [provider(asProvider(str("EMAIL_PRIMARY"))), provider(asProvider(str("EMAIL_FALLBACK")))].filter(
    (p): p is SmtpProvider => !!p,
  ),
  replyTo: str("EMAIL_REPLY_TO"),
  /** Total emails a day across all providers. */
  emailDailyCap: num("EMAIL_DAILY_CAP", 1500),
  /** Part of the daily cap kept for sign-in codes, so reminders can never use it all up. */
  emailCodeReserve: num("EMAIL_CODE_RESERVE", 200),
  /** Required by US law (CAN-SPAM) in reminders and newsletters. Without it, reminders aren't sent. */
  postalAddress: str("POSTAL_ADDRESS"),
  /** Most reminder emails one scheduled run sends. The rest go the next day. */
  reminderBatch: num("REMINDER_BATCH", 250),
  /** Fewest answers before "% of people" is shown, so tiny numbers don't mislead. */
  statsMinAnswers: num("STATS_MIN_ANSWERS", 20),
};

export const features = {
  db: !!(env.mongoUri && env.tokenSecret),
  get email() {
    return this.db && env.emailProviders.length > 0;
  },
  get reminders() {
    return this.email && !!env.postalAddress;
  },
};

/** What client components need to know (no secrets). */
export const publicFeatures = () => ({ db: features.db, email: features.email, reminders: features.reminders });
export type PublicFeatures = ReturnType<typeof publicFeatures>;
