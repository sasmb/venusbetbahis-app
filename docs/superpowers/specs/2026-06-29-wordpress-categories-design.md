# WordPress Category Taxonomy — Design

**Date:** 2026-06-29
**Site:** venussports.live (headless WordPress + Next.js frontend)
**Goal:** Create a nested category taxonomy in WordPress so the Next.js frontend auto-renders browsable archive pages.

---

## Context

`venussports` is a headless WordPress site. The Next.js frontend (Colby Fayock `next-wordpress-starter`) reads categories from WordPress via WPGraphQL (`WORDPRESS_GRAPHQL_ENDPOINT=https://venussports.live/graphql`). Category archive pages are generated automatically at `/categories/<slug>` from whatever categories exist in WordPress (see `src/pages/categories/[slug].js`, `src/lib/categories.js`). **No frontend code changes are required** — creating the categories in WordPress is sufficient.

Structure modeled on competitor `sportsboom.com` (sport hubs + betting commercial hub + browsable parents), localized for Turkey.

---

## Decisions

- **Structure:** Nested by theme.
- **Parents:** Real, browsable categories (each gets its own archive page).
- **Names:** Exactly as provided (English).
- **Descriptions:** Auto-written, following Google's meta-description guidance — unique per category, short (1–2 sentences), accurate, people-first, no keyword stuffing.
- **Creation method:** WordPress REST API (`POST /wp-json/wp/v2/categories`) authed with an Application Password. Parents created first, then children reference parent IDs.

---

## Taxonomy (13 categories)

### Parents
| Name | Slug | Description |
|---|---|---|
| Sports | `sports` | Coverage across Turkey's biggest sports — football, basketball, volleyball, horse racing, Formula 1, and combat sports — with news, predictions, and analysis. |
| Betting | `betting` | Betting guides, tips, and IDDAA coverage to help Turkish bettors understand markets, odds, and strategies. |
| Match Center | `match-center` | Pre-match previews and post-match recaps for the fixtures that matter, with lineups, key stats, and verdicts. |

### Children of Sports
| Name | Slug | Description |
|---|---|---|
| Süper Lig | `super-lig` | Turkish Süper Lig news, match predictions, and team analysis — from the title race to the relegation battle. |
| Basketball (BSL) | `basketball-bsl` | Basketbol Süper Ligi coverage: team news, game previews, and analysis from Turkey's top basketball league. |
| Volleyball (Sultanlar Ligi) | `volleyball-sultanlar-ligi` | Sultanlar Ligi news, match previews, and standings from Turkey's premier women's volleyball league. |
| Horse Racing (TJK) | `horse-racing-tjk` | TJK horse racing coverage with race cards, form analysis, and tips for Turkish racing fans. |
| Formula 1 | `formula-1` | Formula 1 race previews, results, and analysis across the Grand Prix season. |
| MMA & Boxing | `mma-boxing` | MMA and boxing news, fight previews, and results from the biggest cards in combat sports. |

### Children of Betting
| Name | Slug | Description |
|---|---|---|
| Betting Guides | `betting-guides` | Step-by-step betting guides explaining markets, odds, and strategies for new and experienced bettors. |
| IDDAA & Turkey Betting | `iddaa-turkey-betting` | IDDAA coverage and Turkey-focused betting tips, including markets, rules, and how-to walkthroughs. |

### Children of Match Center
| Name | Slug | Description |
|---|---|---|
| Match Previews | `match-previews` | Match previews with predicted lineups, head-to-head form, and expert verdicts ahead of kickoff. |
| Match Recaps | `match-recaps` | Match recaps breaking down results, key moments, and player performances after the final whistle. |

---

## Implementation

A Node script (`scripts/create-categories.mjs`) that:
1. Reads `WP_USER` and `WP_APP_PASSWORD` from the environment (never hardcoded).
2. Creates the 3 parents, capturing their returned `id`.
3. Creates the 10 children with the correct `parent` id.
4. Is **idempotent**: before creating, checks if a category with the slug already exists (`GET /wp-json/wp/v2/categories?slug=`); skips or updates instead of duplicating.
5. Logs each created/skipped category with its id and link.

Auth: HTTP Basic header `Authorization: Basic base64(WP_USER:WP_APP_PASSWORD)` against `https://venussports.live/wp-json/wp/v2/categories`. Requires a user with `manage_categories` (Editor or Admin).

---

## Out of scope (flagged for follow-up)

- **Navigation menu:** Creating categories does not add them to the site nav (frontend reads a WordPress *menu* at the PRIMARY location). Separate task if header links are wanted.
- **URL style:** Categories serve at `/categories/<slug>`, not `/super-lig/` like sportsboom. Changing this is a larger frontend routing change.
- **Assigning posts:** Categories are empty until posts are assigned to them.
