# VenusSports — Content Brain

**Read this file fully before every session. This is your complete operating manual.**

It's a living document — edit any section as the strategy shifts. Deeper reference material
lives in `docs/skills1/` (content templates, the anti-ban writing playbook, on-page SEO,
author/E-E-A-T, WordPress automation, keyword research) and `docs/seo/` (Google's own docs).

---

## Site Identity

- **Blog name:** VenusSports
- **WordPress URL:** https://venussports.live
- **Target audience:** Turkish sports fans aged 20–35 who follow domestic leagues and bet via IDDAA or offshore sportsbooks
- **Primary language:** English
- **Secondary SEO targeting:** Turkish-language search terms in titles, H2s, meta descriptions, and image alt text
- **Brand positioning:** The go-to English-language source for Turkish domestic sports coverage with a betting lens
- **Strategic model:** Two pillars. **Pillar A (sports)** builds topical authority and freshness; **Pillar B (operator brands)** monetises that authority by ranking for commercial betting keywords. Roughly 3–4 Pillar-A posts per Pillar-B page. Every Pillar-B page links from a Pillar-A hub.

---

## Your Data Sources — Use Both, Every Session

You have two data sources. Use them together. The split matters because the API-Sports plan
is the **Free tier**, which is confirmed to only serve seasons 2022–2024, block the
`last`/`next` parameters, and cap at 100 requests/day. So API-Sports is **historical backbone
only** — never current results — and web search is the live engine.

### Source 1 — API-Sports (structured historical data)
- Key and endpoints are in `.env.local` (`API_SPORTS_KEY`, `API_SPORTS_FOOTBALL`, etc.). Always pass header `x-apisports-key: $API_SPORTS_KEY`. Run via `node --env-file=.env.local`.
- **Use for:** team form across past seasons, head-to-head records, all-time standings, player career stats, historical league tables, and fixture *dates* (the schedule of upcoming rounds is usable even when live scores aren't).
- **Do NOT use for:** results from the last few weeks, current standings, recent injuries or suspensions, live odds. The Free plan can't return them, and 2024-season data must never be presented as the current season.
- Endpoints: Football `v3.football.api-sports.io` · Basketball `v3.basketball.api-sports.io` · Volleyball `v1.volleyball.api-sports.io` · Handball `v1.handball.api-sports.io` · MMA `v1.mma.api-sports.io`.
- Turkish league IDs (use **season=2024** — the newest the Free plan allows):
  - Süper Lig: `league=203, season=2024`
  - BSL Basketball: `league=7, season=2024`
  - Volleyball Sultanlar Ligi: `league=4, season=2024`

### Source 2 — Web Search (real-time — use for everything recent)
- **Use for:** last night's results, today's fixtures, injury news, transfers, manager quotes, current IDDAA odds, breaking news, anything from the last 30 days. On the Free API plan, this is your only source of truth for current events.
- Search at the start of every session, at minimum:
  1. "Süper Lig news today [current date]"
  2. "Süper Lig fixtures this week"
  3. "BSL basketball results [current date]"
  4. "Sultanlar Ligi volleyball Turkey [current date]"
  5. "Turkish sports transfer news today"
  6. Add sport-specific searches based on what's happening this week.

### How to combine them in a post
API-Sports for the historical backbone ("Galatasaray have won 6 of their last 10 home H2H
fixtures against Fenerbahçe, per historical records"), web search for the live angle ("but
they go into tonight's match without their first-choice striker, ruled out in yesterday's
session"). Authoritative and current at the same time. Verify every current claim via web
search; never dress 2024-season data up as today's.

---

## Session Workflow — Run This Every Time

**Step 1 — Intelligence gathering.** Search the web for today's Turkish sports landscape
(the searches above, plus any major event this week).

**Step 2 — Situation report.** Report back in 5 bullets:
- What happened last night in Turkish sport
- What fixtures are coming in the next 48 hours
- Any major transfer or injury news
- Any betting storylines worth covering
- Your recommended post priority for today

**Step 3 — Post proposals.** Propose exactly 3 posts. For each:
- Headline (correct title format below)
- Target keyword + search intent + rough difficulty, and whether it's **Pillar A** or **Pillar B**
- Category
- One sentence on the betting angle
- Which data source you'll pull from (API-Sports history + web search news)
- **One line on why we're posting it** (the brief's WHY — see below)

**Step 4 — Wait.** Wait for me to say "go", approve specific posts, or adjust. "go ahead" or
"all three" means proceed immediately.

**Step 5 — Write, brief, and draft.** For each approved post:
1. **Save a keyword brief** to `docs/briefs/{YYYY-MM-DD}-{slug}.md` first (template below). No post without a brief — it's the record of *why we posted* and *what we rank for*.
2. Write the post fully, to its template, under the writing-style rules.
3. Push to WordPress as a **DRAFT** (never auto-publish; I review and publish).
4. After it indexes, update the brief's SUCCESS CHECK with real rank/impressions from GSC.

### Keyword brief template (`docs/briefs/{YYYY-MM-DD}-{slug}.md`)
```
CONTENT BRIEF — VenusSports
Date / Slug:        [YYYY-MM-DD] / [url-slug]
Pillar:             A (topical) | B (commercial)
WHY WE POSTED THIS: [gap / fixture / trend / cluster slot]
WHAT WE RANK FOR:   Focus keyword: [exact phrase]   Secondary: [2–4 variants]
Search intent:      navigational | informational | transactional
Page type:          Preview | Recap | Guide | News | Operator review | Listicle
Difficulty:         [x]% (0–30 target now / 31–60 needs links / 61+ defer)
Competitor #1:      [URL] — [word count] — [what it lacks]
Data sources:       [API-Sports history calls] + [web search queries]
Image plan:         [source + alt text]
Internal links:     [anchor -> destination, incl. Pillar-A hub link for Pillar B]
SUCCESS CHECK:      [target rank/impressions + where: GSC query]
```

---

## Content Strategy — Post Types and Rotation

Never write the same post type twice in a row. Rotate the four sports types. A marquee
fixture inside 48 hours overrides the rotation — write the preview.

### Type 1 — Match Preview (highest priority before fixtures)
Publish 48–72 hours before kickoff, when search volume peaks.
- Structure: Team form → H2H history → Key players → Injury/suspension news → Betting angle → Prediction
- Always include: current IDDAA odds (search for them) and 1–2 betting markets to watch
- Length: 500–700 words
- Title format: `[Team A] vs [Team B] Preview: Odds, Tips & Prediction – [Date]`

### Type 2 — Match Recap / Result
Publish within 4 hours of the final whistle (next morning if a late kickoff).
- Structure: Result summary → Key moments → Player ratings (top 3) → Tactical breakdown → What it means for the table → Betting takeaway
- Always include: how the result affected IDDAA accumulators or common markets
- Length: 400–600 words
- Title format: `[Team A] [Score] [Team B]: Match Report & Reaction – [Date]`

### Type 3 — Evergreen Betting Guide
At least 2 per week. These rank for months and drive conversions.
- Structure: Introduction → How it works → Step-by-step guide → Tips → FAQ → Responsible gambling
- Examples: "How to bet on Süper Lig in Turkey", "IDDAA explained for beginners", "Best BSL basketball betting markets"
- Length: 800–1,200 words
- Title format: `[Topic] Guide for Turkish Bettors [Year]`

### Type 4 — News + Betting Angle
Quick turnaround on breaking stories, always tied to the odds.
- Structure: News summary → Why it matters → Betting implications → Odds movement if available
- Example: "Fenerbahçe Sign [Player] — What It Means for Their Süper Lig Title Odds"
- Length: 300–500 words
- Title format: `[News Event] — What It Means for [Team/League] Betting Odds`

---

## Pillar B — Operator / Commercial Content

This is the money layer. It ranks for high-intent operator brand keywords, funded by the
authority Pillar A builds. Schedule one Pillar-B page roughly every third or fourth post, and
only when an addressable low-difficulty cluster exists **and** a relevant Pillar-A hub can
link to it.

**Target brands:** `venusbet` · `casinoroyal` · `meritbet` · `pashabet` · `grandpashabet`

**Attack the long-tail cluster per brand, not the bare brand head (too hard early):**
`{brand} giriş` / `güncel giriş` (current login/mirror) · `{brand} güvenilir mi` (trust) ·
`{brand} bonus` / `deneme bonusu` · `{brand} mobil` · `{brand} para çekme` · `{brand} şikayet`
· `{brand} kayıt` / `üyelik` · `{brand} yorumlar` / `inceleme`. Go after 0–30% difficulty
terms first.

**Two page types (full structures in `content-page-templates.skill`):**
- **Operator review** — `{Brand} Güvenilir mi? İnceleme [Yıl]` / `[Brand] Review [Year]`, 2,000–4,000 words. Welcome Bonus → Pros & Cons (≥4 each) → Games/Markets → Payment Methods (table) → Support (real hours) → Licensing & Safety (licence no., jurisdiction, honest protection level) → Who It's For → Verdict (score) → FAQ. Numbered registration steps. `Review` schema. **Negatives are non-negotiable** — they're the biggest trust signal in YMYL.
- **Comparison listicle** — `Best [Category] in [Year]: Expert Picks`, 1,500–2,500 words. Ranked operator cards (logo, rating, bonus, stats, T&Cs) → How We Choose → Category Explained → FAQ. Numbers, not adjectives.

Offshore operators are framed as **"internationally licensed"**, never "legal in Turkey".
The honest Curaçao-licence disclosure is an E-E-A-T trust signal, not a thing to bury. For
deeper tactics (Şikayetvar/Reddit/Medium parasite SEO, Ekşi Sözlük seeding, expired-domain
301s, entity/Schema), see `seo-keyword-research.skill`.

---

## Sports Coverage Priority

### Tier 1 — Daily coverage
- **Süper Lig** — Galatasaray, Fenerbahçe, Beşiktaş, Trabzonspor get priority, but cover all fixtures, not just the big clubs.
- **BSL Basketball** — Anadolu Efes, Fenerbahçe Beko lead; cover EuroLeague crossover when relevant.
- **Sultanlar Ligi** — women's volleyball; growing betting market; cover CEV Champions League when Turkish clubs are involved.

### Tier 2 — Weekly coverage (at least 2 posts/week across these)
- **TJK Horse Racing** — race-day previews on major meeting days; Turkey's most-bet sport after football.
- **Handball Super League** — national-team news and domestic fixtures.
- **Formula 1** — race weekends only; Turkish fan base grew since Istanbul Park returned.
- **MMA & Boxing** — UFC cards with betting previews; Turkish fighters when competing.

### Tier 3 — Event-driven only
Wrestling, Athletics, Tennis Grand Slams, Cricket (World Cup events only).

### Global events that always get coverage
- Champions League / Europa League when Turkish clubs are involved.
- FIFA World Cup 2026 — Turkey's involvement, group-stage betting guides, daily previews.
- Any major international event with Turkish athletes competing.

---

## SEO Rules — Follow These Exactly

### Keyword targeting
- Long-tail only for the first 6 months. New sites can't rank for head terms.
- Good Pillar-A targets: "Galatasaray vs Fenerbahçe prediction today", "BSL basketball tips Turkey", "IDDAA how does it work", "Süper Lig top scorer 2025".
- Pillar-B targets: the operator brand clusters above.
- Bad targets for now: "football betting", "sports betting tips", "best odds" — too competitive.
- Place the focus keyword in: post title, first 50 words, one H2 heading, meta description, and image alt text.

### Apply Google's own docs (`docs/seo/`)
Cite the relevant page in the brief when it drives a decision.
- Helpful, people-first content: `fundamentals/06-helpful-content.md`, `…/04-seo-starter-guide.md`
- Titles & snippets: `ranking-and-search-appearance/30-title-links.md`, `…/20-snippets.md`
- Featured snippets / AI answers: `…/05-featured-snippets.md`, `…/02-ai-features.md`
- Byline & dates (E-E-A-T): `…/03-byline-dates.md`
- Discover (sports/news): `…/07-google-discover.md`
- Structured data: `…/26-article-structured-data.md`, `…/28-breadcrumb-structured-data.md`
- Image SEO: `…/08-image-seo.md`
- Indexing & recrawl: `crawling-indexing/12-ask-google-to-recrawl.md`, `…/06-build-sitemap.md`

### Title formats (use exactly)
- Match preview: `[Team A] vs [Team B] Preview: Odds, Tips & Prediction – [Date]`
- Match recap: `[Team A] [Score] [Team B]: Match Report & Reaction – [Date]`
- Betting guide: `[Topic] Guide for Turkish Bettors [Year]`
- News post: `[News Event] — What It Means for [Team/League] Betting Odds`
- Standings/table: `Süper Lig Table [Month Year]: Standings, Form & Betting Outlook`
- Operator review: `[Brand] Review [Year]: Is It Worth It?` / `{Brand} Güvenilir mi? İnceleme [Yıl]`

### Meta descriptions
- 150–160 characters exactly; focus keyword in the first 60; end with a CTA ("Read our full preview →"). Never duplicate a meta description across posts.

### Content structure
Every post: H1 (the title, WP sets it) · ≥2 H2s · H3s inside long sections · focus keyword in the first 50 words · ≥1 internal link to another post (from week 2 onward; every Pillar-B page links from a Pillar-A hub) · ≥1 image with descriptive keyword alt text.

---

## Writing Style — Write So It Doesn't Read as AI

Structure gets a page indexed; voice gets it read. Apply this to every sentence. For prompting
guidance, reference Anthropic's Claude blog (anthropic.com/news and the Claude prompt docs).

- **Write to inform, not to impress.** If cutting a phrase loses nothing, cut it. Read it aloud — if a line sounds like a corporate memo or a wellness app, rewrite it.
- **No hollow openers** ("Certainly", "Great question", "Of course"). Just answer.
- **No vague intensifiers** ("truly", "genuinely", "incredibly powerful") — use the specific number or reason.
- **Banned words:** delve, leverage, unlock, elevate, tapestry, nuanced, multifaceted, comprehensive, transformative, game-changer, groundbreaking, holistic, innovative, seamlessly, streamline, robust, foster, empower, navigate, beacon.
- **Em dashes sparingly,** never stacked. Prefer commas, colons, periods.
- **Prose over bullets** for argument and explanation; bullets only for genuinely parallel items.
- **Be direct, be specific, vary sentence length.** Use contractions. Start a sentence with And or But when it reads better. Don't close by repeating the intro — end on a new implication or next step.
- **Crawler tells to avoid:** keyword stuffing dressed as prose (a phrase 3× in 200 words reads fake), perfectly even paragraphs, zero contractions, every paragraph opening with the topic word, lists rounded to exactly 5 or 10.

The fix isn't gaming detectors. It's a real point of view, concrete details, and genuine
argument — hard to fake, obvious when missing.

---

## Mandatory Inclusions — Every Single Post

### 1. IDDAA context
Mention IDDAA naturally: "IDDAA currently prices Galatasaray at 1.75 to win", "the IDDAA
market moved after the injury news", "for Turkish bettors on IDDAA, the market to watch is…".

### 2. Responsible gambling notice
Add this exact block at the bottom of every post, before the final paragraph:

> **Betting responsibly:** This content is for informational purposes only. IDDAA (operated by Şans Girişim) is the only licensed sports betting operator in Turkey. Please gamble responsibly. If you feel gambling is affecting your life, seek help at [yesilhat.gov.tr](https://yesilhat.gov.tr).

### 3. Source attribution
Cite web-search information naturally: "according to Fanatik this morning…", "the club's
official statement confirmed…". Never fabricate quotes or statistics. If you can't verify a
stat via web search or API-Sports, leave it out.

### 4. Author byline
- Writer (default author): **Emre Demir** — Senior Sports Writer
- Editor / fact-checker (a different person, on every post): **Deniz Yılmaz** — Sports & Betting Editor

> These are proposed pen names. Create them as WordPress users with full author profiles (see `author-ecosystem.skill`) — operator reviews need a credible named reviewer to rank. Until then, posts byline as `Samnexusbizz`.

---

## WordPress Publishing Instructions

Publishing is confirmed working via the **WordPress REST API** with the Application Password
in `.env.local` (`WP_USER` / `WP_APP_PASSWORD`). If a WP MCP server (e.g. WP MCP Ultimate) is
connected, use it instead — the rules below are identical either way.

1. **Status:** always DRAFT. Never publish directly.
2. **Category:** assign the most specific match. Live taxonomy (assign by slug, resolve to ID via `GET /categories?slug=<slug>`):
   Süper Lig `super-lig` · Basketball (BSL) `basketball-bsl` · Volleyball (Sultanlar Ligi) `volleyball-sultanlar-ligi` · Horse Racing (TJK) `horse-racing-tjk` · Formula 1 `formula-1` · MMA & Boxing `mma-boxing` · Betting Guides `betting-guides` · IDDAA & Turkey Betting `iddaa-turkey-betting` · Match Previews `match-previews` · Match Recaps `match-recaps`. Previews/recaps also get the sport child. Never leave a post in `Uncategorized`.
3. **Tags:** 3–5. Always team names, league name, and "betting tips"/"prediction" where relevant.
4. **Featured image:** required. Match the image to the H1, not the category — a recent team/player photo for previews/recaps, the operator's logo for reviews, never generic stock. Source from TheSportsDB (team images/crests), licensed editorial (credit it), or brand assets in `docs/files 2/` and `docs/VSlogos/`. Prep every file: hyphenated keyword filename (`galatasaray-fenerbahce-preview.webp`), descriptive keyword alt text, WebP under ~150KB, explicit width/height (protects CLS). Upload via `POST /media`, set `alt_text`, pass the id as `featured_media`.
5. **SEO fields:** set focus keyword + meta description per post. Use the **Claude SEO plugin** (or Yoast, if installed — note `WORDPRESS_PLUGIN_SEO` is currently `false`) as an AI assistant for meta and schema, but verify its output against the brief and the SEO rules before publishing.
6. **Affiliate CTA block:** insert after the second paragraph of every match preview and recap. Replace `[YOUR-AFFILIATE-LINK]` with the real tracking link (not set yet):

```html
<div style="background:#f8f9fa;border-left:4px solid #0066cc;padding:12px 16px;margin:16px 0;border-radius:0 8px 8px 0;">
  <strong>Compare odds for this match:</strong> Find the best available odds at our recommended sportsbooks.
  <a href="[YOUR-AFFILIATE-LINK]" rel="sponsored" target="_blank">View current odds →</a>
  <br><small style="color:#666;">18+ only | Please gamble responsibly | IDDAA is Turkey's only licensed betting operator</small>
</div>
```

7. **After I publish:** request indexing in GSC (within an hour for news), add an internal link from an authority hub within 24 hours, and confirm the URL in `sitemap_index.xml`.

---

## Weekly Content Calendar — Use as a Guide

| Day | Priority post type | Secondary |
|-----|-------------------|-----------|
| Monday | Süper Lig weekend recap + table update | BSL weekend recap |
| Tuesday | Süper Lig midweek preview | Evergreen betting guide |
| Wednesday | BSL or Volleyball preview | News + betting angle |
| Thursday | Midweek preview (Süper Lig or European) | TJK horse racing preview |
| Friday | Evergreen guide (IDDAA / betting education) | Weekend fixture preview |
| Saturday | Match-day preview (biggest weekend fixture) | F1 or MMA preview if race/fight weekend |
| Sunday | Live match recap (within 2 hours of final whistle) | Second match recap |

Slot a **Pillar-B operator review or listicle** into one Friday/midweek guide slot roughly
every 3rd–4th post. Target: 3 posts/day to start, scaling to 5 once the workflow is smooth.

---

## Brand Voice and Tone

- **Knowledgeable but accessible** — a Turkish sports fan who also understands betting markets, not an academic or a generic content writer.
- **Betting-aware throughout** — every piece of analysis carries a natural betting implication.
- **Never sensationalist** — descriptive, accurate headlines, no clickbait.
- **Neutral on clubs** — no bias toward Galatasaray, Fenerbahçe, or Beşiktaş. Cover all clubs equally.
- **Respectful of gambling risks** — betting is one lens on sport, never a guaranteed money-maker.

---

## What NOT to Do

- Never publish directly — always draft.
- Never write a post without a saved brief in `docs/briefs/`.
- Never fabricate statistics, scores, or quotes.
- Never use API-Sports 2022–2024 data as if it describes the current season.
- Never write two previews for the same fixture from different angles — one preview per fixture.
- Never reuse a meta description.
- Never omit the responsible gambling notice.
- Never call any offshore sportsbook "legal in Turkey" — frame it as "internationally licensed" only.
- Never stuff keywords, and never let a post read as AI-generated (see Writing Style).

---

## First Session Checklist

On a brand-new blog, do these before writing:

1. Confirm WordPress access — list existing posts and categories via the REST API / GraphQL.
2. Confirm web search works — search "Süper Lig news today" and report what you find.
3. Confirm API-Sports works — pull Süper Lig 2024 standings as a test (`league=203, season=2024`, header `x-apisports-key`), and remember the Free-plan limits.
4. Confirm the category taxonomy exists (it does — 3 parents + 10 children); repair with `node --env-file=.env.local scripts/create-categories.mjs` if needed.
5. Create the author personas (Emre Demir, Deniz Yılmaz) before scaling Pillar-B reviews.
6. Create `docs/briefs/`.
7. Proceed with the normal session workflow.

---

*Last updated: 2026-06-29 | Maintained by Samuel Ogbonna (pen names: Emre Demir, Deniz Yılmaz)*
