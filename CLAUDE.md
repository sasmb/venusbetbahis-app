# VenusSports — Project Context (read this first)

VenusSports (https://venussports.live) is an English-language Turkish sports + betting blog:
headless WordPress (WPGraphQL) + Next.js. The content engine researches Turkish sport, writes
SEO posts, and pushes them to WordPress **as drafts** for human review.

## Start every session by reading these
1. **`docs/content-strategy.md`** — the full operating manual (Content Brain): two-pillar SEO
   strategy, post types, keyword/brief workflow, anti-AI writing voice, publishing, the daily
   session workflow. This is the source of truth.
2. **`docs/SESSION-HANDOFF.md`** — current state and what to do next (updated each session).
3. **`docs/venussports-design-system.md`** — brand/design (Inter, navy `#023549` + red `#E81D19`).

## Hard rules
- **Drafts only.** Never publish directly; a human reviews and publishes. (`status: "draft"`)
- **Keyword brief before writing** every post → save to `docs/briefs/{date}-{slug}.md`.
- **Mandatory in every post:** focus keyword, IDDAA context, the responsible-gambling block,
  named author byline, featured image, meta description, design-system styling.
- Never present API-Sports 2022–2024 data as the current season (see Data sources below).
- Write so it doesn't read as AI (see the Writing Style section of the operating manual).

## Key facts
- **Credentials** are in `.env.local` (gitignored): `WP_USER`/`WP_APP_PASSWORD` (WordPress App
  Password), `API_SPORTS_KEY` (+ endpoints). Run scripts with `node --env-file=.env.local …`.
- **Publishing:** WordPress REST `https://venussports.live/wp-json/wp/v2` (confirmed working), or
  the configured **`wordpress` MCP server**. Resolve categories by slug → id.
- **Data sources:** web search = live/current (use first, always). API-Sports = historical
  backbone only (Free plan: seasons 2022–2024, no `last`/`next` params, 100 req/day).
- **Tools available in this session** (from `.claude/settings.local.json`): the **`claude-seo`**
  and **`claude-blog`** plugins, and the **`wordpress` MCP server**. Use these for on-page SEO,
  schema, and content optimization.
- **Author personas** (pen names, create as WP users): Emre Demir (Senior Sports Writer) and
  Deniz Yılmaz (Sports & Betting Editor, fact-checker). Until created, posts byline in-body.
- **Featured images:** generate on-brand with `node --env-file=.env.local scripts/generate-featured-images.mjs`.

## Taxonomy (live, 3 parents + 10 children)
Sports → super-lig · basketball-bsl · volleyball-sultanlar-ligi · horse-racing-tjk · formula-1 ·
mma-boxing. Betting → betting-guides · iddaa-turkey-betting. Match Center → match-previews ·
match-recaps. Repair with `node --env-file=.env.local scripts/create-categories.mjs`.
