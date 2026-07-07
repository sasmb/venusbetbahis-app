# VenusSports

🔗 **Live site: [venussports.live](https://venussports.live)**

**VenusSports is a Turkish sports and betting publication covering the Süper Lig, Turkish
basketball and volleyball, horse racing, Formula 1 and combat sports, with honest IDDAA
betting guides, match previews and expert predictions.** Written in English for Turkish sports
fans, every page pairs real match analysis with clear, responsible betting context.

## What the site covers

VenusSports is built around two connected ideas: in-depth sports coverage that builds genuine
authority, and straight-talking betting guidance that helps readers bet more responsibly.

- **Football / Süper Lig.** Galatasaray, Fenerbahçe, Beşiktaş and the wider league: title-race
  analysis, transfer impact (for example Osimhen at Galatasaray), match previews and recaps.
- **Match previews and predictions.** Data-led previews for domestic fixtures and major
  international games (World Cup 2026, France vs Sweden and similar), with form, key numbers
  and a clear, qualified prediction.
- **Basketball (Basketbol Süper Ligi).** BSL betting markets, team form and how to read
  Turkish basketball odds.
- **Volleyball (Sultanlar Ligi).** Turkey's top women's volleyball league, results and
  betting markets.
- **Horse racing (TJK).** Veliefendi racing, the Gazi Koşusu and at yarışı betting basics.
- **Formula 1 and combat sports.** Grand Prix previews, F1 betting context, and UFC and
  boxing predictions.
- **IDDAA and betting guides.** What IDDAA is, how it works (IDDAA nasıl oynanır), accumulator
  and market explainers, plus honest reviews of betting operators serving the Turkey market.

## Who it is for

Turkish sports fans, roughly aged 20 to 35, who follow the domestic leagues and either bet
through IDDAA or are curious how betting markets actually work. The tone is knowledgeable and
plain-spoken, never hype.

## Responsible gambling

Betting content on VenusSports always carries a responsible-gambling message. The site does not
promise winnings, never presents betting as income, and points readers to support resources.
Coverage is informational and aimed at adults.

## How it is built

A headless setup: WordPress manages the content, Next.js renders a fast, statically optimised
front end, and the two talk over WPGraphQL.

- **Front end:** Next.js (pages router), React, SCSS modules
- **Content:** WordPress via WPGraphQL at `WORDPRESS_GRAPHQL_ENDPOINT`
- **SEO:** per-page titles and meta descriptions, canonical URLs, Open Graph and Twitter cards,
  and JSON-LD structured data (Article, BreadcrumbList, Organization, WebSite) generated in
  `src/lib/json-ld.js`, plus an auto-generated sitemap
- **Design system:** Inter typeface, brand navy `#023549` and red `#E81D19` (see
  `docs/venussports-design-system.md`)
- **Live data:** Oddspedia widgets for live scores and odds

## Local development

```bash
pnpm install
pnpm dev
```

Create `.env.local` with at least:

```
WORDPRESS_GRAPHQL_ENDPOINT="https://venussports.live/graphql"
```

## Scripts

- `pnpm dev` — start the dev server
- `pnpm build` — production build
- `pnpm lint` — run ESLint

## Branches and deployment

- `main` — production, deploys to [venussports.live](https://venussports.live)
- `develop` — integration and testing
- Feature branches open a pull request and get an automatic Vercel preview URL to review
  before merging.

## Credits

Originally scaffolded from the next-wordpress-starter (MIT).
