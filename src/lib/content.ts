// Server-only: reads scenario files from content/ at build time.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Scenario } from "../types";
import { SUPPORTED_CHANNELS } from "./scenarios";

const CONTENT = join(process.cwd(), "content");

let cache: Scenario[] | null = null;

export function getScenarios(): Scenario[] {
  if (cache) return cache;
  const dir = join(CONTENT, "scenarios");
  cache = readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Scenario)
    .filter((s) => SUPPORTED_CHANNELS.has(s.channel));
  return cache;
}

export const getScenario = (id: string) => getScenarios().find((s) => s.id === id);

export const getCategories = () => [...new Set(getScenarios().map((s) => s.category))];

export interface DailyEntry {
  date: string;
  id: string;
}

export function getDailySchedule(): DailyEntry[] {
  const raw = JSON.parse(readFileSync(join(CONTENT, "daily.json"), "utf8")) as { schedule: DailyEntry[] };
  return raw.schedule;
}
