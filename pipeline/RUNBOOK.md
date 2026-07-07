# VenusSports Pipeline — Runbook

How to actually run the content engine each session. Read this + `../venussports-pipeline-spec.md`.

## Why hybrid (read once)

The pipeline splits into two kinds of work:

- **Deterministic code** (this folder) owns the parts that must be reliable and repeatable:
  the build queue, the guardrails/QA gate, WordPress publishing, and logging. These never
  depend on a model "remembering" a rule — the QA gate is plain code and is unit-tested.
- **Claude (you), following this runbook,** owns the intelligence: pulling Semrush data via
  the Semrush MCP, reading the live SERP for the information-gain angle, and drafting in the
  house voice. These can't run as an unattended `node` daemon here because Semrush and the
  drafting model are session-bound MCP tools, not raw API keys in `.env.local`.

So "run it in the backend continuously" = a human (or a scheduled Claude session) walks the
queue with the commands below. The code enforces the guardrails so the intelligence layer
can never quietly publish something non-compliant.

## One-time setup

1. Authors: run `scripts/create-authors.mjs` (or the WordPress MCP) to create the two
   personas, then write `docs/author-ids.json`:
   ```json
   { "sports":  { "id": 0, "byline": "Humble Jason, Senior Sports Writer", "factchecker": "Samuel Ogbonna" },
     "betting": { "id": 0, "byline": "Samuel Ogbonna, Sports & Betting Editor", "factchecker": "Humble Jason" } }
   ```
   Until IDs exist, the pipeline drafts with an in-body byline (never a fake author).
2. Confirm `.env.local` has `WP_USER` + `WP_APP_PASSWORD`.

## The loop (one page at a time — never batch whole articles)

```
# 0. See the queue and pick the next page (tier order)
node --env-file=.env.local pipeline/run.mjs status
node --env-file=.env.local pipeline/run.mjs next            # prints the page's scaffold

# 1–3. You (Claude) do the intelligence stages for that page — see below.
#      Write the draft body to a scratch file, e.g. drafts/SB-01.md

# 4. QA GATE (code) — must pass or it will not publish
node --env-file=.env.local pipeline/run.mjs qa drafts/SB-01.md --page SB-01

# 5. Create the WordPress DRAFT (still human-reviewed before going live)
#    payload JSON: { "title","content","excerpt","slug" }
node --env-file=.env.local pipeline/run.mjs publish drafts/SB-01.json --page SB-01
```

### Stage 1 — Entity + SERP map (Claude + Semrush MCP)
- Semrush MCP: `keyword_research` / report `phrase_this` + `phrase_kdi`, database **`tr`**, on the
  target keyword → confirm volume/KD/trend.
- Semrush MCP: `organic_research` / `phrase_organic` on the keyword → who ranks now; pick the
  **information-gain** angle they're all missing.
- List real entities (teams, leagues, bet types, licensing bodies: Nesine/Misli/Bilyoner/Tuttur/Spor Toto).
- **HARD STOP** if the keyword matches a Guardrail-0 exclusion (the `next` command already
  refuses to queue those, but re-check any keyword you add by hand).

### Stage 2 — Semantic structure
- H2/H3 outline only. Answer-first summary in the first ~50 words.
- Exactly one functional data block: a **table** or **numbered steps** (this is what the QA
  gate checks for as the information-gain signal).
- One original-analysis section (your data/POV, not a rehash of the SERP).

### Stage 3 — Draft (to the house standard — this is what makes posts *valuable*)

Write to the post-type template, in the house voice, with the mandatory inclusions. The QA
gate mechanically checks much of this; the rest is on you. Source: `docs/content-strategy.md`
+ `docs/insight-checklist.md`.

**Pick the post-type structure:**
- **Match Preview** (500–700w): Team form → H2H → Key players → Injury/suspension → Betting angle → Prediction. Title: `[A] vs [B] Preview: Odds, Tips & Prediction – [Date]`.
- **Match Recap** (400–600w): Result → Key moments → Player ratings (top 3) → Tactical read → What it means for the table → Betting takeaway. Title: `[A] [Score] [B]: Match Report & Reaction – [Date]`.
- **Evergreen Guide** (800–1,200w): Intro → How it works → Step-by-step → Tips → FAQ → Responsible gambling. Title: `[Topic] Guide for Turkish Bettors [Year]`.
- **News + betting angle** (300–500w): News → Why it matters → Betting implications → Odds movement. Title: `[Event] — What It Means for [Team/League] Betting Odds`.

**Writing voice — write so it doesn't read as AI** (the gate flags these as warns; fix every one):
- Inform, don't impress. If cutting a phrase loses nothing, cut it. Read it aloud.
- No hollow openers ("Certainly", "Great question"), no vague intensifiers ("truly", "genuinely").
- **Banned words:** delve, leverage, unlock, elevate, tapestry, nuanced, multifaceted, comprehensive, transformative, game-changer, groundbreaking, holistic, innovative, seamlessly, streamline, robust, foster, empower, beacon.
- Em-dashes sparingly (house style: commas/periods). Prose over bullets. Use contractions, vary sentence length. Don't end by repeating the intro.
- Don't stuff the keyword (a phrase 3× in 200 words reads fake — the gate catches density > 2.5%).

**Insight gate (news/reaction posts) — `docs/insight-checklist.md`:** answer *"what does the reader still not know after every other outlet's version?"* Tag ≥1 angle (second-order consequence, counter-narrative, pattern-over-time, overlooked stakeholder, what-the-number-means, falsifiable prediction, local/Turkish lens) and back it with a **stat + named source + date**. Insight without evidence is opinion.

**On-page SEO (gate warns if missing):** focus keyword in the title, the first 50 words, one H2, the meta, and image alt. ≥2 H2s. ≥1 internal link to another VenusSports page (Hub-A hub link for any betting page). Meta description 150–160 chars, keyword in first 60, ends with a CTA, never reused.

**Google Search Central checks (from `docs/seo`, gate warns):**
- **Visible byline date** — a labelled, user-visible date (`Last updated: 5 July 2026` / `Yayınlandı …`). Ground: `docs/seo/ranking-and-search-appearance/03-byline-dates.md`. (Keep it consistent with the `dateModified`/`datePublished` the frontend JSON-LD emits.)
- **Inline images** — every `<img>` needs descriptive **alt** text and a short, descriptive, hyphenated **filename** (`galatasaray-osimhen.webp`, never `IMG_1234.jpg`). Ground: `docs/seo/ranking-and-search-appearance/08-image-seo.md`. Only fires on inline `<img>`; the WordPress featured image is set separately.
- **Not checked here (frontend's job):** canonical tags, Core Web Vitals, and JSON-LD live in the Next.js `<head>`, not the post body — enforce those with the `seo-speed-optimization` skill.

**Mandatory inclusions (every post):**
- Natural **IDDAA context** (e.g. "IDDAA prices Galatasaray at 1.75").
- **Responsible-gambling block** before the final paragraph. Use the corrected resource — **Yeşilay / YEDAM, ALO 115, yesilay.org.tr** (NOT `yesilhat.gov.tr`, which is dead and still wrongly listed in the old manual).
- **Named author byline** (resolved from WordPress via author-rotation; a different person fact-checks).
- **Featured image** with hyphenated-keyword filename + descriptive alt, WebP < ~150KB, explicit width/height.
- Cite web-sourced facts naturally; never fabricate a stat, score, or quote — if unverifiable, leave it out.

**Hub B/C only:** the `18+` notice and Yeşilay/ALO 115 link are a hard gate reject if missing.

> **The full review + fact-check + author-assignment + posting standard is `docs/content-review-standard.md`.**
> Every post clears its two layers (docs/seo content audit + the QA gate below) before it becomes a draft.

### Stage 4 — QA gate (code, non-negotiable)
`run.mjs qa` runs two tiers:
- **Rejects (block publish):** access-intent phrase, offshore brand, unlicensed operator,
  missing 18+/Yeşilay on B/C, no information-gain block, thin (<600 words), near-duplicate.
- **Warns (house standard — fix before publishing):** banned AI words, em-dash overuse, hollow
  openers, keyword stuffing, missing H2s, focus keyword not in first 50 words, no internal link,
  meta length off. These don't block the exit code, but a page isn't done until warns are clear.

Reject → fix at Stage 2/3 and re-run. Exits non-zero on reject so it can gate a script or CI step.

### Stage 5 — Publish (draft) + log
`run.mjs publish` creates the post as **draft** (never live; `ALLOW_PUBLISH=1` required to override,
and we don't). Then append a line to `docs/SESSION-HANDOFF.md` pipeline log.

## Quarterly maintenance (freshness — spec §6)
- Re-pull Semrush (`organic_research` keyword-gap vs 1–2 legit competitors) → queue new spokes.
- Fixture-driven: previews before / recaps after each matchweek (keeps Hub A fresh).
- Broken-link sweep + evergreen refresh when IDDAA rules/licensing change.

## Link building — see `link-engine/`
Topical authority is the on-site half; `link-engine/` is the off-site half (digital PR + data assets).
