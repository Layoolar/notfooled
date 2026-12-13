import type { MetadataRoute } from "next";
import { getCategories, getScenarios } from "../lib/content";
import { absoluteUrl } from "../site";
import { features } from "../server/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/daily", "/practice", "/scams", "/what-now", "/cheat-sheet", "/partners", "/about", "/privacy",
    ...(features.db ? ["/family"] : []), ...(features.reminders ? ["/reminders"] : []), ...(features.email ? ["/backup"] : [])];
  return [
    ...pages.map((p) => ({ url: absoluteUrl(p), changeFrequency: p === "/daily" ? ("daily" as const) : ("weekly" as const) })),
    ...getCategories().map((c) => ({ url: absoluteUrl(`/scams/${c}`), changeFrequency: "weekly" as const })),
    ...getScenarios().map((s) => ({ url: absoluteUrl(`/scam/${s.id}`), lastModified: s.last_reviewed })),
  ];
}
