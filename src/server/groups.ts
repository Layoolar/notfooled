import { randomInt } from "node:crypto";
import { db, type GroupDoc, type GroupMember } from "./db";
import { hmac, randomToken, safeEqual } from "./security";
import { addDays } from "../lib/dates";

export const LIMITS = {
  family: { members: 20, keepDays: 180 },
  class: { members: 60, keepDays: 60 },
} as const;

const WORDS = [
  "MAPLE", "RIVER", "CEDAR", "MEADOW", "HARBOR", "WILLOW", "SUMMIT", "PRAIRIE", "CANYON", "BIRCH",
  "ORCHARD", "LANTERN", "COMPASS", "BEACON", "GARDEN", "ROBIN", "FALCON", "OTTER", "BISON", "HERON",
  "SPRUCE", "ASPEN", "CLOVER", "THISTLE", "PEBBLE", "COBALT", "AMBER", "COPPER", "SILVER", "JUNIPER",
];

/** Display names and group names: trimmed, no control characters, limited length. */
export function cleanName(raw: unknown, max: number): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  return s.length ? s : null;
}

export const normalizeCode = (raw: unknown) =>
  typeof raw === "string" && /^[A-Za-z]{3,10}-\d{3}$/.test(raw.trim()) ? raw.trim().toUpperCase() : null;

function newMember(name: string) {
  const token = randomToken();
  const member: GroupMember = {
    id: randomToken(9),
    name,
    tokenHash: hmac(`member:${token}`),
    joinedAt: new Date(),
    lastDate: null,
    streak: 0,
    scores: {},
  };
  return { member, token };
}

const expiry = (kind: GroupDoc["kind"]) => new Date(Date.now() + LIMITS[kind].keepDays * 86_400_000);

export async function createGroup(name: string, kind: GroupDoc["kind"], memberName: string) {
  const groups = (await db()).collection<GroupDoc>("groups");
  const { member, token } = newMember(memberName);
  for (let i = 0; i < 8; i++) {
    const code = `${WORDS[randomInt(WORDS.length)]}-${String(randomInt(100, 1000))}`;
    try {
      await groups.insertOne({ _id: code, name, kind, createdAt: new Date(), expiresAt: expiry(kind), members: [member] });
      return { code, memberId: member.id, token };
    } catch (e) {
      if ((e as { code?: number }).code !== 11000) throw e; // code taken: try another
    }
  }
  throw new Error("Couldn't find a free group code");
}

export async function joinGroup(code: string, memberName: string) {
  const groups = (await db()).collection<GroupDoc>("groups");
  const g = await groups.findOne({ _id: code }, { projection: { kind: 1 } });
  if (!g) return { error: "notfound" as const };
  const { member, token } = newMember(memberName);
  // Only add if there's room (checked in the same update, so two people can't overfill it).
  const res = await groups.updateOne(
    { _id: code, [`members.${LIMITS[g.kind].members - 1}`]: { $exists: false } },
    { $push: { members: member }, $set: { expiresAt: expiry(g.kind) } },
  );
  if (!res.matchedCount) return { error: "full" as const };
  return { code, memberId: member.id, token };
}

/** The group, if this device's member id and key are valid. */
export async function authMember(code: string, memberId: unknown, token: unknown) {
  if (typeof memberId !== "string" || typeof token !== "string") return null;
  const g = await (await db()).collection<GroupDoc>("groups").findOne({ _id: code });
  const m = g?.members.find((x) => x.id === memberId);
  if (!g || !m || !safeEqual(m.tokenHash, hmac(`member:${token}`))) return null;
  return { group: g, member: m };
}

/** Records a daily score for a member and updates their streak. Keeps the last 14 days of scores. */
export async function recordResult(group: GroupDoc, member: GroupMember, date: string, score: number) {
  if (member.scores[date] !== undefined) return; // first result of the day counts
  const streak = member.lastDate === addDays(date, -1) ? member.streak + 1 : member.lastDate === date ? member.streak : 1;
  const scores: Record<string, number> = { ...member.scores, [date]: score };
  for (const d of Object.keys(scores)) if (d < addDays(date, -13)) delete scores[d];
  await (await db()).collection<GroupDoc>("groups").updateOne(
    { _id: group._id, "members.id": member.id },
    {
      $set: {
        "members.$.scores": scores,
        "members.$.lastDate": date > (member.lastDate ?? "") ? date : member.lastDate,
        "members.$.streak": streak,
        expiresAt: expiry(group.kind),
      },
    },
  );
}

export async function leaveGroup(group: GroupDoc, memberId: string) {
  const groups = (await db()).collection<GroupDoc>("groups");
  await groups.updateOne({ _id: group._id }, { $pull: { members: { id: memberId } } });
  await groups.deleteOne({ _id: group._id, members: { $size: 0 } });
}

/** What members see: names, streaks and recent scores. No keys. */
export function summary(g: GroupDoc, viewerId: string, today: string) {
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, -i));
  return {
    code: g._id,
    name: g.name,
    kind: g.kind,
    maxMembers: LIMITS[g.kind].members,
    members: g.members.map((m) => ({
      id: m.id,
      name: m.name,
      you: m.id === viewerId,
      today: m.scores[today] ?? null,
      streak: m.lastDate === today || m.lastDate === addDays(today, -1) ? m.streak : 0,
      playedThisWeek: week.filter((d) => m.scores[d] !== undefined).length,
    })),
  };
}
