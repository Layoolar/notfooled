# Scenario content

Each file in `scenarios/` is one practice message. `daily.json` says which message is the daily challenge on each date. Run `npm run validate` after any edit (the build runs it too).

## Fields

| Field | Required | Notes |
|---|---|---|
| `id` | yes | Same as the filename, e.g. `bank-001` |
| `title` | yes | Short name. It's public (scam library, page heading, search results), so it must **not** give the answer away: no "Real", "Fake" or "Scam". |
| `category` | yes | One of the keys in `CATEGORY_LABELS` (`src/lib/labels.ts`), e.g. `bank-impersonation`, `delivery-scam`, `utility-scam`. Add a label and an intro there for a new category. |
| `channel` | yes | `email` or `sms` (later: `whatsapp`) |
| `difficulty` | yes | `beginner`, `intermediate`, `advanced` |
| `is_scam` | yes | `true` / `false` |
| `brand` | no | Key from `brands.json`. Emails show a header band in that brand's colors. Set it on scams too: scammers copy branding. |
| `abuses_real_service` | no | `true` for scams sent through a real company's system (e.g. a fake invoice from paypal.com). Lets a scam use a real sender domain; the lesson is to judge what the message asks, not just who sent it. |
| `context` | no | Shown *before* the message, e.g. "You just paid $47.50 at Target." Some messages can only be judged with context. |
| `sender_name` | yes | Display name |
| `sender_address` | yes | Email address, SMS sender ID, or phone number |
| `subject` | email only | `null` for SMS |
| `received_at` | yes | Display time, e.g. `10:42 AM` |
| `body` | yes | Message text. `[[label]]` marks where a link is shown; `label` must match an entry in `links`. |
| `links` | yes | `[{ "label", "url" }]`. `label` is what the reader sees; `url` is where it really goes (shown on hover / long-press). They can differ — that's a lesson. |
| `attachments` | no | `[{ "filename" }]` |
| `red_flags` | yes | Warning signs (empty for real messages) |
| `safe_signs` | yes | Signs that a message is real (empty or short for scams) |
| `explanation` | yes | "How you could have known" |
| `correct_action` | yes | What to do instead |
| `follow_up` | yes | One multiple-choice question: `{ question, options: [{ text, correct, feedback }] }`, exactly one correct |
| `origin` | yes | Where it comes from (see Provenance below): `synthetic`, `adapted` or `real` |
| `origin_note` | adapted/real | One sentence shown to learners, e.g. "Follows unpaid-toll texts reported to the FBI in 2024." |
| `source_url` | adapted/real | Link to the official source (https) |
| `reviewed_by` | yes | `pending` until a person has read it and checked its facts, then the reviewer's name |
| `license` | yes | `original` for content we wrote; otherwise the source's license |
| `last_reviewed` | yes | `YYYY-MM-DD` |

### Red flags and safe signs

```json
{ "target": "body", "match": "Dear Customer", "type": "generic-greeting", "text": "Your real bank addresses you by name." }
```

- `target`: `sender_name`, `sender_address`, `subject`, `body`, `link`, `attachment`
- `match`: exact text inside the target, used to draw a tappable hotspot. It must appear **exactly once**. Leave it out for a sign about the whole message (e.g. "No tracking number"); it's then listed, not highlighted. For `link`, `match` is the link's `label`.
- `type`: from the lists below. Lets the app report "you keep missing urgency tricks" and build the cheat sheet automatically.

**Red flag types:** `lookalike-domain`, `free-email`, `spoofed-sender`, `unknown-number`, `generic-greeting`, `urgency`, `threat`, `asks-for-secrets`, `upfront-fee`, `too-good-to-be-true`, `link-mismatch`, `suspicious-link`, `unexpected`, `personal-account`, `off-platform`, `authority-claim`, `vague-details`, `callback`, `reply-trick`, `fake-check`, `no-verify`, `real-service-abuse`, `remote-access`, `gift-card`

Each type has a name and a tip in `FLAG_TIPS` (`src/lib/labels.ts`). Add one there when you add a type.

**Safe sign types:** `official-domain`, `uses-your-name`, `matches-your-action`, `no-request`, `points-to-app`, `link-matches`, `specific-details`, `known-sender`

## Rules

- Brands and the learner (Jordan Taylor, Columbus, Ohio) come from `brands.json`.
- US phone numbers use 555-0100 to 555-0199, the range reserved for fiction. SMS short codes start with 0, which real US short codes never do.
- Cards and accounts appear only as "ending in 4821"-style last four digits.
- Real brands (Wells Fargo, Amazon, USPS, IRS…) are fine, named in `brands.json` with a color and a plain-text wordmark. **Never add official logo files.**
- Scam senders and scam link destinations must use `.example` domains. Real messages may use the company's real domain (add it to the allowlist in the checker).
- Real-company job scams use a fictional employer, so no real company is accused of running a scam.

## Provenance

Every scenario says where it comes from, and learners see it under the explanation:

| `origin` | Meaning | Label shown |
|---|---|---|
| `synthetic` | Written for training to show a known pattern | "Example written for training." |
| `adapted` | Closely follows a scam (or real message format) described by an official source: FTC, FBI/IC3, USPIS, SSA OIG, a state AG. Names, links and numbers changed. | "Based on a real scam pattern." + `origin_note` + Source link |
| `real` | The actual text from a public source that allows reuse, with personal details removed | "Real scam message." + Source link |

- Never label AI-written text as `real`. Content written with AI help is `synthetic`, or `adapted` if it follows a cited source.
- `real` messages still follow every safety rule: replace all links and phone numbers.
- `reviewed_by` stays `pending` until a person has read the scenario and checked its claims (for example "the IRS doesn't text"). The checker lists pending ones.

## Daily challenge

`daily.json` has one `{ "date": "YYYY-MM-DD", "id": "..." }` per day, in the learner's local date. Dates without an entry fall back to a stable pick from the date, so the site never runs out. A daily message needs at least 3 tappable red flags (scams) or 2 tappable safe signs (real messages). Aim for about 1 real message in 4 days, and avoid the same category two days in a row.
