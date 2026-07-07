# VenusBetBahis — Project Context (read this first)

VenusBetBahis is a Turkish-language sports + betting site: a re-themed fork of VenusSports
(same headless WordPress + WPGraphQL + Next.js architecture, same Turkish market and IDDAA
context). Sister brand, different identity.

## Brand
- **Design:** Inter font, Royal Purple `#5B2A86` (primary accent), Gold `#F5B819` (logo tile
  ONLY, never a background wash or primary accent), Ink Plum `#1E1233` (dark surfaces/text),
  Cream `#F6F2EC` (page background). Tokens in `src/styles/settings/_tokens.scss`.
  Full spec: `../venusbetbahis-brand/venusbet-design-system.md`.
- **Language:** Turkish. `<html lang="tr">`, `SITE_METADATA.language = 'tr'`. All UI + content Turkish.
- **Taxonomy:** betting-led (the name is "Bahis"). Betting/IDDAA hubs lead; sports secondary.
  Finalized when the backend is built.
- **No em-dashes** (— / –) in any content. House anti-AI rule; use commas/periods/parentheses.

## Market & compliance (same as VenusSports)
- Turkey-focused, IDDAA context throughout.
- Responsible gambling: **18+, Türkiye Yeşilay Cemiyeti, YEDAM, ALO 115, yesilay.org.tr**.
  NEVER introduce UK/US compliance (no begambleaware, no 1-800-GAMBLER, no 21+).

## Architecture
- Headless: WordPress backend (content) + Next.js frontend (`src/`) reading it via WPGraphQL
  (`WORDPRESS_GRAPHQL_ENDPOINT`). Content (posts/categories/authors) lives in WordPress.
- **Backend does not exist yet.** Build/render-time WordPress fetches are wrapped to fail soft
  (empty content) so the branded site renders offline. Nav uses a betting-led Turkish
  placeholder (`src/lib/menus.js` `createMenuFromCategories` fallback) until real categories exist.
- Keep Automatic Static Optimization: do NOT add `getInitialProps` to `_app.js`.
  `SITE_METADATA` is a static constant.

## Status
Milestone 1 (branded site, local) is built: purple/gold re-theme, VB logos/favicons, Turkish
chrome + trust pages, betting-led placeholder nav. Run `pnpm dev` → http://localhost:3000.
Next milestones: pipeline fork, WordPress backend + `.tr` domain, author roster, content.
Plan: `../docs/superpowers/plans/2026-07-07-venusbetbahis-m1-branded-site.md`.
