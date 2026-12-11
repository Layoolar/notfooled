// Checks every scenario in content/scenarios against the rules in content/README.md.
// Usage: node scripts/validate-scenarios.mjs
import { readdirSync, readFileSync } from "node:fs";
import { join, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "content", "scenarios");

const REQUIRED = ["id", "title", "category", "channel", "difficulty", "is_scam", "sender_name",
  "sender_address", "received_at", "body", "links", "red_flags", "safe_signs", "explanation",
  "correct_action", "follow_up", "origin", "reviewed_by", "license", "last_reviewed"];
const ORIGINS = ["synthetic", "adapted", "real"];
const CHANNELS = ["email", "sms", "whatsapp"];
const DIFFICULTIES = ["beginner", "intermediate", "advanced"];
const TARGETS = ["sender_name", "sender_address", "subject", "body", "link", "attachment"];
const RED_TYPES = ["lookalike-domain", "free-email", "spoofed-sender", "unknown-number", "generic-greeting",
  "urgency", "threat", "asks-for-secrets", "upfront-fee", "too-good-to-be-true", "link-mismatch",
  "suspicious-link", "unexpected", "personal-account", "off-platform", "authority-claim", "vague-details",
  "callback", "reply-trick", "fake-check", "no-verify", "real-service-abuse", "remote-access", "gift-card"];
const SAFE_TYPES = ["official-domain", "uses-your-name", "matches-your-action", "no-request",
  "points-to-app", "link-matches", "specific-details", "known-sender"];
// Real domains allowed to appear: official sites we tell people to check, and real companies' own domains
// in legitimate messages. Scam domains must always be .example.
const REAL_DOMAIN_ALLOWLIST = ["amazon.com", "wellsfargo.com", "usps.com", "paypal.com", "irs.gov", "ssa.gov", "investor.gov", "identitytheft.gov", "ftc.gov",
  "microsoft.com", "medicare.gov", "fedex.com", "walmart.com"];
const isAllowed = (d) => REAL_DOMAIN_ALLOWLIST.some((a) => d === a || d.endsWith("." + a)); // subdomains like notify.wellsfargo.com
const brands = JSON.parse(readFileSync(join(root, "content", "brands.json"), "utf8")).brands;

const count = (hay, needle) => hay.split(needle).length - 1;
const renderBody = (body) => body.replace(/\[\[(.+?)\]\]/g, "$1");

let errors = 0;
const fail = (id, msg) => { errors++; console.error(`✗ ${id}: ${msg}`); };
const pendingReview = [];

const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
const stats = { total: 0, scam: 0, legit: 0, byCategory: {}, byChannel: {}, flagTypes: {} };

for (const file of files) {
  const fileId = basename(file, ".json");
  let s;
  try {
    s = JSON.parse(readFileSync(join(dir, file), "utf8"));
  } catch (e) {
    fail(fileId, `invalid JSON: ${e.message}`);
    continue;
  }

  for (const k of REQUIRED) if (!(k in s)) fail(fileId, `missing field "${k}"`);
  if (s.id !== fileId) fail(fileId, `id "${s.id}" doesn't match filename`);
  if (!CHANNELS.includes(s.channel)) fail(fileId, `bad channel "${s.channel}"`);
  if (!DIFFICULTIES.includes(s.difficulty)) fail(fileId, `bad difficulty "${s.difficulty}"`);
  if (s.channel === "email" && !s.subject) fail(fileId, "email needs a subject");
  if (s.channel !== "email" && s.subject) fail(fileId, "only emails have a subject");
  // Titles are public (library, page headings, search results), so they must not give the answer away.
  if (/\b(real|fake|scam|legit|genuine|phishing)\b/i.test(s.title ?? "")) fail(fileId, `title "${s.title}" gives away the answer`);
  if (s.brand !== undefined && !brands[s.brand]) fail(fileId, `unknown brand "${s.brand}" (add it to brands.json)`);

  // Provenance: where the scenario comes from (see "Provenance" in content/README.md).
  if (!ORIGINS.includes(s.origin)) fail(fileId, `bad origin "${s.origin}" (use ${ORIGINS.join(", ")})`);
  if (s.origin !== "synthetic") {
    if (!/^https:\/\//.test(s.source_url ?? "")) fail(fileId, `origin "${s.origin}" needs a source_url (https)`);
    if (!s.origin_note) fail(fileId, `origin "${s.origin}" needs an origin_note`);
  }
  if (s.reviewed_by === "pending") pendingReview.push(fileId);
  else if (!s.reviewed_by) fail(fileId, 'reviewed_by must be "pending" or the reviewer\'s name');

  // Links: every [[label]] in the body has a links entry, and vice versa.
  const bodyLabels = [...(s.body ?? "").matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1]);
  const linkLabels = (s.links ?? []).map((l) => l.label);
  for (const l of bodyLabels) if (!linkLabels.includes(l)) fail(fileId, `body link [[${l}]] has no entry in links`);
  for (const l of linkLabels) if (!bodyLabels.includes(l)) fail(fileId, `links entry "${l}" is not placed in body`);

  const targetText = {
    sender_name: s.sender_name ?? "",
    sender_address: s.sender_address ?? "",
    subject: s.subject ?? "",
    body: renderBody(s.body ?? ""),
    attachment: (s.attachments ?? []).map((a) => a.filename).join("\n"),
  };

  const checkSigns = (list, kind, allowedTypes) => {
    for (const [i, f] of (list ?? []).entries()) {
      const where = `${kind}[${i}]`;
      if (!TARGETS.includes(f.target)) fail(fileId, `${where} bad target "${f.target}"`);
      if (!allowedTypes.includes(f.type)) fail(fileId, `${where} bad type "${f.type}"`);
      if (!f.text) fail(fileId, `${where} has no text`);
      if (kind === "red_flags") stats.flagTypes[f.type] = (stats.flagTypes[f.type] ?? 0) + 1;
      if (f.match === undefined) continue; // whole-message sign
      if (f.target === "link") {
        if (!linkLabels.includes(f.match)) fail(fileId, `${where} link match "${f.match}" is not a link label`);
      } else {
        const n = count(targetText[f.target] ?? "", f.match);
        if (n !== 1) fail(fileId, `${where} match "${f.match}" found ${n} times in ${f.target} (needs exactly 1)`);
      }
    }
  };
  checkSigns(s.red_flags, "red_flags", RED_TYPES);
  checkSigns(s.safe_signs, "safe_signs", SAFE_TYPES);

  if (s.is_scam && !(s.red_flags?.length)) fail(fileId, "scam has no red flags");
  if (s.is_scam === false && s.red_flags?.length) fail(fileId, "legit message has red flags");
  if (s.is_scam === false && !(s.safe_signs?.length)) fail(fileId, "legit message has no safe signs");

  const opts = s.follow_up?.options ?? [];
  if (!s.follow_up?.question) fail(fileId, "follow_up has no question");
  if (opts.length < 2) fail(fileId, "follow_up needs at least 2 options");
  if (opts.filter((o) => o.correct === true).length !== 1) fail(fileId, "follow_up needs exactly one correct option");
  for (const [i, o] of opts.entries()) if (!o.text || !o.feedback) fail(fileId, `follow_up option ${i} needs text and feedback`);

  // Safety: no unexpected real domains or real-looking phone numbers anywhere in the scenario.
  const strings = [];
  (function collect(v) {
    if (typeof v === "string") strings.push(v);
    else if (v && typeof v === "object") Object.values(v).forEach(collect);
  })({ ...s, source_url: undefined }); // source links point at real official sites, on purpose
  const allText = strings.join("\n");
  const withoutEmailNames = allText.replace(/[\w.+-]+@/g, "@"); // "refunds@x.example" → "@x.example"
  for (const [d] of withoutEmailNames.matchAll(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/gi)) {
    const lower = d.toLowerCase().replace(/^www\./, "");
    if (lower.endsWith(".example") || isAllowed(lower)) continue;
    fail(fileId, `real-looking domain "${d}" (use a .example domain, or add an official domain to the allowlist)`);
  }
  // US phone numbers must be in 555-0100..0199, the range reserved for fiction.
  for (const [p] of allText.matchAll(/\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g)) {
    if (!/555[\s.-]01\d\d$/.test(p)) fail(fileId, `phone number "${p}" must use 555-01xx`);
  }
  // Real US short codes never start with 0, so ours always do.
  if (s.channel === "sms" && /^\d{5,6}$/.test(s.sender_address) && !s.sender_address.startsWith("0"))
    fail(fileId, `short code "${s.sender_address}" must start with 0`);
  // Scams must never use a real domain for the sender or a link destination, unless the lesson is that
  // scammers abuse a real service (e.g. fake invoices sent through PayPal's own system).
  if (s.is_scam && !s.abuses_real_service) {
    for (const d of [s.sender_address.split("@")[1], ...(s.links ?? []).map((l) => { try { return new URL(l.url).hostname; } catch { return l.url; } })]) {
      if (d && !d.endsWith(".example")) fail(fileId, `scam uses a real domain "${d}" (must be .example)`);
    }
  }

  stats.total++;
  s.is_scam ? stats.scam++ : stats.legit++;
  stats.byCategory[s.category] = (stats.byCategory[s.category] ?? 0) + 1;
  stats.byChannel[s.channel] = (stats.byChannel[s.channel] ?? 0) + 1;
}

// The daily schedule: real dates, no repeats, and scenarios with enough signs to find by tapping.
const daily = JSON.parse(readFileSync(join(root, "content", "daily.json"), "utf8")).schedule ?? [];
const byId = new Map(files.map((f) => { const x = JSON.parse(readFileSync(join(dir, f), "utf8")); return [x.id, x]; }));
const seenDates = new Set();
for (const e of daily) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date) || Number.isNaN(Date.parse(e.date))) fail("daily.json", `bad date "${e.date}"`);
  if (seenDates.has(e.date)) fail("daily.json", `${e.date} is listed twice`);
  seenDates.add(e.date);
  const sc = byId.get(e.id);
  if (!sc) { fail("daily.json", `${e.date}: unknown scenario "${e.id}"`); continue; }
  const findable = (sc.is_scam ? sc.red_flags : sc.safe_signs).filter((x) => x.match).length;
  if (findable < (sc.is_scam ? 3 : 2)) fail("daily.json", `${e.date}: "${e.id}" has too few signs to find (needs ${sc.is_scam ? 3 : 2})`);
}
const lastDaily = daily.map((e) => e.date).sort().at(-1);

console.log(`\n${stats.total} scenarios: ${stats.scam} scam, ${stats.legit} legit (${Math.round((stats.legit / stats.total) * 100)}% legit)`);
console.log(`Daily schedule: ${daily.length} days, through ${lastDaily ?? "(none)"}`);
console.log("By channel:", stats.byChannel);
console.log("By category:", stats.byCategory);
console.log("Red flag types:", stats.flagTypes);
if (pendingReview.length) {
  console.warn(`\n⚠ ${pendingReview.length} scenario(s) not yet reviewed by a person (reviewed_by: "pending"):\n  ${pendingReview.join(", ")}`);
  console.warn('  Read each one, check its facts, then set reviewed_by to your name.');
}

if (errors) {
  console.error(`\n${errors} problem(s) found.`);
  process.exit(1);
}
console.log("\nAll scenarios valid.");
