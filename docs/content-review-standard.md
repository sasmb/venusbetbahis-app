# Content Review, Fact-Check & Publishing Standard

**Every VenusSports post — pipeline-generated or hand-written — passes this before it becomes a
draft, and stays a draft until a human publishes it.** This is the fact-check/review gate, where
the author is assigned, and the path to posting. Source of truth for "is this post ready?".

It has two review layers (both must pass), then author assignment, then draft-only posting.

---

## Layer 1 — Content-quality audit (judgment, grounded in `docs/seo`)

Google's own docs (`docs/seo/`) are the rubric. Check each item; fix before proceeding.

- **Answer-first.** The focus-keyword answer is in the first ~50 words. → `ranking-and-search-appearance/05-featured-snippets.md`
- **Comprehensive & complete**, covering the whole topic (definition, how-to, sub-types,
  edge cases, glossary). → `fundamentals/06-helpful-content.md`
- **Non-commodity / unique POV** — at least one thing beyond common knowledge (original worked
  example, original list, data, first-hand/expert take, local Turkish lens). A rehash of the SERP
  is not enough. → `fundamentals/07-generative-ai-optimization.md`
- **NOT padded to a word count.** Length is *not* a ranking factor; comprehensiveness is. Do not
  add filler to hit a number. → `fundamentals/04-seo-starter-guide.md` ("no magical word count")
- **Featured-snippet / PAA surface** — a FAQ answering the real "People Also Ask" cluster with
  concise, liftable 40–60-word answers. → `ranking-and-search-appearance/05`
- **Descriptive-anchor internal links**, hub→spoke (never "tıklayın"/"click here"). → `04-seo-starter-guide.md`
- **Facts web-verified, never fabricated;** sources named naturally. Illustrative numbers (example
  odds) must be labelled as examples. → `06-helpful-content.md`
- **Featured image** planned, with descriptive alt + short hyphenated filename. → `ranking-and-search-appearance/08-image-seo.md`
- **Visible byline + date** ("Yayınlandı: …", "Güncellendi: …"). → `ranking-and-search-appearance/03-byline-dates.md`
- **E-E-A-T is real, not manufactured** — real author identity, honest disclosure, an actual
  review; never a fabricated expert or dead `sameAs`. On YMYL (betting) this is the trust bar.
  → `06-helpful-content.md`, `03-spam-policies.md` (scam & fraud, scaled content)

## Layer 2 — QA gate (code, non-negotiable)

```
node --env-file=.env.local pipeline/run.mjs publish drafts/<ID>.json --page <ID> --dry-run
```

Must report **✓ pass with ZERO rejects AND ZERO warns.** (Autopilot blocks on warns too.)

- **Rejects (hard):** operator-access intent, offshore/unlicensed brand, missing 18+/Yeşilay on a
  Hub B/C page, no information-gain block (table or numbered steps), thin (<600 words), near-duplicate.
- **Warns (also clear before posting):** banned AI words, em-dash overuse, keyword stuffing, focus
  keyword not in first 50 words, <2 H2, no internal link, meta length off, missing byline date,
  inline `<img>` without alt / with a generic filename.

> Turkish gotcha: JS lowercases capital `İ` to `i`+combining-dot, so a sentence-initial `İddaa`
> won't satisfy the "keyword in first 50 words" check. Lead the intro with a lowercase mid-sentence
> occurrence (e.g. "Yeni başlayanlar için iddaa nasıl oynanır…"), or fix `norm()` in `guardrails.mjs`.

---

## Author assignment & fact-check model

Resolved automatically at publish time from `docs/author-ids.json` by the page's **hub → role**
(`pipeline/lib/author-rotation.mjs`). One admin app password (`sam nexusbizz`, id 2) sets the WP
`author` field — no per-author credentials. The **fact-checker is the other persona**, and that
review must genuinely happen and be shown honestly on-site (`reviewedBy`), never faked.

| Hub | Category | Author (WP id) | Fact-checked by |
|---|---|---|---|
| A — Sports | super-lig | **Humble Jason** (3) | Samuel Ogbonna |
| B — Legal Betting Education | iddaa-turkey-betting | **Samuel Ogbonna** (4) | Humble Jason |
| C — Consumer Safety | betting-guides | **Samuel Ogbonna** (4) | Humble Jason |

---

## Images (every post) — saved to the WordPress Media Library, never local

Grounded in `docs/seo/ranking-and-search-appearance/08-image-seo.md` + `fundamentals/04-seo-starter-guide.md`.

- **Featured / OG card (REQUIRED).** On-brand 1200×630 card, generated (zero licensing risk).
  Run *after the draft exists* (it reads the live WP title):
  ```
  node --env-file=.env.local scripts/generate-og-card.mjs --id <postId> --label "<EYEBROW>"
  ```
  Sets `featured_media` + `alt_text`. This doubles as the social/OG share image.
- **In-body hero (STANDARD — every article going forward).** Only **licensed free stock** — Pexels / Unsplash / Pixabay /
  Wikimedia Commons. **Never Google Images or a random web grab** (copyright → Google legal-removal
  demotions, `03-spam-policies.md`). **No identifiable people, players, or club/kit** (image rights +
  Pexels/Pixabay "sensitive use" clause near gambling). Quality bar: **download at 1080p or better**
  (Pexels `?w=1920`, or the original) and **never crop** — resize the long edge only so the full
  frame is kept and aspect is preserved (`cwebp -q 80 -resize 1920 0` for landscape; for a portrait
  source constrain width instead, e.g. `-resize 1200 0`; prefer landscape sources for heroes).
  Target **WebP ≤ ~350KB** (quality wins over the old 150KB target, but keep it reasonable for LCP).
  Give it a **descriptive hyphenated filename**, real **alt** text, explicit **width/height** matching
  the actual pixels (CLS), and a source credit. Upload to WP media, embed in the body, then
  **re-run the QA gate** (an inline `<img>` triggers `img_alt` + `img_filename`).
  (The branded OG card stays **1200×630** — that is the correct social/OG spec, not a crop.)
- **Both live in WordPress** (`/wp-content/uploads/…`), verified by fetching the `source_url` (HTTP 200).
  Local files are only build sources.

## Posting = draft only

```
node --env-file=.env.local pipeline/run.mjs publish drafts/<ID>.json --page <ID>
```

Creates the post as **`status: draft`**, author + category set. **Never publishes live** — a human
reviews and publishes (hard rule, `CLAUDE.md`). After a human publishes, the human/next session:
generates the featured image, requests indexing / updates the sitemap, and confirms the Next.js
frontend emits the page's per-type schema (`schema` field in `topic-map.json`).

See `pipeline/RUNBOOK.md` for the full Stage 0–5 loop this standard sits inside.
