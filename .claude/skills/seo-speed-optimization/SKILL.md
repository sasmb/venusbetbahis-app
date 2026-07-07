---
name: seo-speed-optimization
description: Use when adding, editing, or reviewing any Next.js page or component on the VenusSports headless-WordPress site, or when auditing the site for SEO, Open Graph/JSON-LD, Core Web Vitals, LCP, image, or accessibility issues. Run new page/template/image files through this before considering them done.
---

# SEO & Speed Optimization (VenusSports)

## Overview
VenusSports is a YMYL (betting) headless-WordPress + Next.js 13 (Pages Router) site using
`react-helmet` for `<head>` and `next/image` for hero images. SEO quality and Core Web Vitals
are ranking factors. This skill is the checklist + the project's known gotchas. Run every new or
changed page, template, or image component through the Per-File Pass below, then verify.

## When to Use
- Creating/editing a page in `src/pages/**` or a template in `src/templates/**`.
- Adding or changing any image rendering (`FeaturedImage`, `Image`, raw `<img>`).
- Touching `<head>` metadata, canonicals, Open Graph, or `src/lib/json-ld.js`.
- Auditing the site for SEO/LCP/a11y regressions.

## Per-File Pass

**Any page/template:**
1. **Renders inside `<Layout>`** (gives the `<main>` landmark + canonical + helmet defaults). A page that hand-rolls `Nav`/`Footer` (like `index.js`) has **no `<main>`** — add one. a11y + SEO.
2. **Title is the BARE page/post title** when set via the page Helmet. `Layout` applies a `titleTemplate` of `%s - <site>`, so any manual `` `${title} - ${siteTitle}` `` produces a **doubled suffix** (`Title - VenusSports - VenusSports`). Feed the bare title to `metadata.title`; build the full branded form only for `og:title`/`twitter:title`.
3. **Real meta description**, not a generic fallback. Prefer the WP `excerpt`, tag-stripped: `excerpt?.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()`. Only fall back to a generic string if that is empty.
4. **Canonical + trailing slash.** `trailingSlash: true` is set, so canonicals end in `/`. Any URL you emit in JSON-LD (e.g. `WebSite.url`) must match — end site-root URLs in `/`.
5. **JSON-LD** present and correct for the type: `Article` (posts), `BreadcrumbList`, `WebPage` (static), `Person` (authors). On `Article`, include `author.url` (`${homepage}${authorPathByName(name)}`). Posts also need a visible `<Breadcrumbs>` to back the breadcrumb JSON-LD.
6. **Open Graph image = the real featured image** (`featuredImage.sourceUrl`, already absolute — do **not** prefix `homepage`). Never point `og:image` at `/images/og/{slug}.png`: the `socialImages` generator is disabled and that dir is empty, so it 404s. Add `og:image:width/height` from `featuredImage.mediaDetails` when available.
7. **Headings sequential** (one `<h1>`, no skipped levels) and **color contrast** AA.

**Any image:**
8. **Above-the-fold / LCP image → `next/image`** with `priority`, `sizes`, and either intrinsic `width`/`height` or `fill` inside a `position:relative` box (see `FeaturedImage`). This is what produces avif/webp + responsive srcset + preload. Below-the-fold images stay lazy.
9. **Alt text.** WP exposes alt as `altText` (spread in at call sites). Map `alt || altText` — reading `alt` alone ships an **empty alt**.
10. **Connection warmup.** Images that load straight from `venussports.live` (non-`next/image`, e.g. post-card thumbs) benefit from the `preconnect`/`dns-prefetch` to that host in `_document.js` — keep it.

## Author URL gotcha
An author page resolves only when the WP user **slug equals `parameterize(name)`** — `getUserByNameSlug` matches on `parameterize(user.name)`, but the index links via `author.slug`. The auto-generated `sam nexusbizz` (WP slug `samnexusbizz`, but `parameterize` → `sam-nexusbizz`) **404s** because of this mismatch. New personas (`Humble Jason`→`humble-jason`, `Samuel Ogbonna`→`samuel-ogbonna`) are consistent and resolve. WPGraphQL only exposes users with a **published** post — see the project memory `venussports-authors-pages`.

## Verify (always, before "done")
```bash
npx eslint <changed files>      # must exit 0
npx next build                  # "Compiled successfully" + prerenders the 5 posts with next/image
```
A clean `next build` is the real gate — it compiles, optimizes images, and runs `getStaticProps` against WP.

## Quick Reference
| Concern | Right answer | File |
|---|---|---|
| Page title | bare title; template adds suffix | page Helmet + `Layout.js` |
| Meta description | cleaned `excerpt`, then generic | page `getStaticProps`/component |
| og:image | `featuredImage.sourceUrl` (absolute) | `posts/[slug].js` |
| Article author | include `author.url` | `lib/json-ld.js` |
| Hero image | `next/image` `fill` + `priority` + `sizes` | `FeaturedImage.js` |
| Alt | `alt || altText` | image components |
| `<main>` landmark | render inside `Layout` | page |
| Site-root JSON-LD url | end in `/` | `lib/json-ld.js` |

## Common Mistakes
- Re-adding the `/images/og/{slug}.png` og:image (it 404s).
- Converting the **shared** `Image` component to `next/image` wholesale — only the hero (`FeaturedImage`) needs it; card thumbs are fine as WP-srcset `<img>`.
- Forgetting `sizes` with `next/image fill` (build warns, ships no responsive srcset).
- Manually appending the site title and getting the doubled suffix.
