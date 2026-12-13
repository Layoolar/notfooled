import { MongoClient, type Db } from "mongodb";
import { attachDatabasePool } from "@vercel/functions";
import { env } from "./env";

// One client per server instance, reused across requests (and across hot reloads in development).
const g = globalThis as unknown as { _mongo?: { client: MongoClient; ready: Promise<Db> } };

/** The database, with indexes created on first use. Throws if MONGODB_URI isn't set. */
export function db(): Promise<Db> {
  if (!env.mongoUri) throw new Error("MONGODB_URI is not set");
  if (!g._mongo) {
    // Small pool: the free cluster allows a limited number of connections, shared by all instances.
    const client = new MongoClient(env.mongoUri, { maxPoolSize: 5, maxIdleTimeMS: 10_000, appName: "notfooled" });
    attachDatabasePool(client);
    const ready = client.connect().then(async () => {
      const d = client.db(env.mongoDb);
      await ensureIndexes(d);
      return d;
    });
    ready.catch(() => {
      g._mongo = undefined; // let the next request try again
    });
    g._mongo = { client, ready };
  }
  return g._mongo.ready;
}

/**
 * Indexes. TTL indexes make MongoDB delete old documents by itself, so no cleanup job is needed.
 * createIndex does nothing if the index already exists.
 */
async function ensureIndexes(d: Db) {
  await Promise.all([
    d.collection("codes").createIndex({ createdAt: 1 }, { expireAfterSeconds: 600 }),
    d.collection("ratelimits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    d.collection("email_counters").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    d.collection("groups").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    d.collection("subscribers").createIndex({ token: 1 }, { unique: true }),
    d.collection("subscribers").createIndex({ status: 1, daily: 1, lastDailySent: 1 }),
  ]);
}

/** Collection document shapes. */
export interface StatsDoc {
  _id: string; // scenario id
  n: number;
  scam?: number; // missing until someone gives this answer
  legit?: number; // missing until someone gives this answer
  unsure?: number; // missing until someone gives this answer
  correct: number;
}

export interface DailyDoc {
  _id: string; // date
  id: string;
  plays: number;
  verdictCorrect: number;
  /** Score (a multiple of 10) → number of players. */
  scores: Record<string, number>;
}

export interface GroupMember {
  id: string;
  name: string;
  tokenHash: string;
  joinedAt: Date;
  lastDate: string | null;
  streak: number;
  /** Date → daily score, last 14 days only. */
  scores: Record<string, number>;
}

export interface GroupDoc {
  _id: string; // join code, e.g. MAPLE-42
  name: string;
  kind: "family" | "class";
  createdAt: Date;
  expiresAt: Date;
  members: GroupMember[];
}

export interface SubscriberDoc {
  _id: string; // email, lowercase
  status: "pending" | "active" | "unsubscribed";
  daily: boolean;
  weekly: boolean;
  token: string;
  createdAt: Date;
  confirmedAt?: Date;
  unsubscribedAt?: Date;
  lastDailySent?: string;
  lastWeeklySent?: string;
}

export interface CodeDoc {
  _id: string; // emailHash:purpose
  codeHash: string;
  tries: number;
  createdAt: Date;
}

export interface BackupDoc {
  _id: string; // emailHash
  progress: unknown;
  updatedAt: Date;
}
