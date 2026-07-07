# VenusSports — Front-End Prep & Design-System Restyle

**Date:** 2026-06-27
**Status:** Design approved, pending spec review
**Scope:** Looks-only restyle + new static pages. No data/plumbing changes.

> Note on location: this spec lives in a **new, isolated** `docs/superpowers/specs/` folder. It is additive — it does not move, modify, or delete any existing file under `docs/`.

---

## 1. Context & goal

The repo is the `next-wordpress-starter` (Next.js + headless WordPress via WPGraphQL), being turned into **VenusSports** — a Turkey-market sports/betting content site, eventually mirroring a sportsboom.com-style structure (~420 URLs across a betting hub + 13 sports). The WordPress backend at `https://venussports.live/graphql` is a **fresh, empty install**.

This phase is deliberately narrow: **apply the VenusSports brand/design system to the existing front end and add a set of static pages — without changing any data-fetching or WordPress integration.** It de-risks everything downstream by making the site *look* right while leaving the *data* path exactly as the starter ships it.

### Locked decisions
- **Eventual target:** full sportsboom-style structure. **This build:** design-system foundation + static pages only.
- **WordPress stays.** No removal, no data/plumbing changes, no `getStaticPaths`/`getStaticProps` edits.
- **Homepage stays WordPress-driven.** We restyle its *look* only.
- **`docs/venussports-landing.html` is a strict visual design guide — not for copy-paste.**
- **`docs/` is untouched.** No file moves, no deletions, no `.DS_Store` removal.
- **Market:** Turkey only. **No region selector.**
- **Language:** English UI/copy now; Turkish localization later.

### Non-goals (explicitly out of scope)
- No new WordPress-content-dependent page templates.
- No edits to data fetching, GraphQL queries, sitemap/feed/search-index plugins.
- No `.DS_Store` cleanup; no relocation of `docs/`.
- No Turkish translation in this phase.
- No betting/casino/sport content templates (deferred to later, content-backed phases).

---

## 2. Architecture overview

Three layers, in dependency order:

1. **Tokens & font** — CSS custom properties + Inter, loaded once, consumed everywhere.
2. **Shared chrome + presentational components** — restyle existing components, add a few new purely-presentational ones. These carry the brand across every page (WP-driven or static).
3. **Pages** — restyle the existing WP-driven homepage's look; add new fully-static content pages.

Data flow is **unchanged**: WP-driven routes keep their existing `getStaticProps`/`getStaticPaths`. New static pages have **no** data dependency (hardcoded English copy). The brand is delivered purely through styles and presentational components, so an empty backend changes nothing about how this work renders.

---

## 3. Section 1 — De-brand (mechanical)

Replace starter/Space-Jelly identity with VenusSports. Files:

| File | Change |
|---|---|
| `package.json` | `name` → `venussports`; `homepage` → `https://venussports.live`; update/clear `author`, `repository`, `bugs`. |
| `README.md` | Replace the starter readme with a short VenusSports project readme. |
| `.all-contributorsrc` | De-brand / reset contributor metadata. |
| `netlify.toml` | Remove starter-specific references. |
| `LICENSE` | Update the copyright owner line. |

**Untouched:** `docs/`, `.DS_Store` files, all WordPress config, all data plumbing.

---

## 4. Section 2 — Design-system foundation (looks)

Source of truth: `docs/venussports-design-system.md`.

### Tokens
- New `src/styles/settings/_tokens.scss` containing the full `:root` block: brand colors (`--red #E81D19`, `--navy #023549`, `--red-tile #DB2925`), neutrals (bone/white/ink scale/line), functional status colors, radii (`8/12/999`), spacing scale (`4…64`).
- Wire it into the existing SCSS settings import chain so tokens are globally available.

### Font
- Load **Inter** (variable, self-hosted preferred per the design doc; `display=swap` to avoid invisible-text delay). Set `--font` and apply to `body`. Add a `.tabular` utility for figures.

### Restyle existing shared components
- `Header` — sticky navy bar, 3px red bottom accent, pill nav.
- `Nav` / `NavListItem` — pill items that fill red on hover/active; dropdown panels (white, bone hover rows, hover bridge, caret rotation).
- `Footer` — navy, red-underlined section headers, social tiles, structure per design doc (now Turkey-single-market; see §6).
- `Breadcrumbs` — white rounded bar on bone strip; navy ancestor links, ink-400 current.
- `Button` — primary (red), secondary (navy outline), ghost.
- `PostCard` — news/article card: white surface, 12px radius, hover lift, star category marker, reserved-height headline, meta row.
- `SectionTitle` — `.sec-head` red-underlined `h2` with optional right-aligned "All X →" link.

### New presentational components (no data deps)
- `CategoryMarker` — red ★ + uppercase label.
- `Tag` / `Badge` — pill tags (sport / live / exclusive variants).
- `AuthorCredit` — bone byline pill (name + role badge + "Last updated" date).
- `ScrollToTop` — fixed red button, fades in past 500px scroll.

---

## 5. Section 3 — Homepage restyle + new static pages

### Homepage (`src/pages/index.js`)
- **Stays WordPress-driven.** No changes to its `getStaticProps` or queries.
- **Restyle the look only**, using `docs/venussports-landing.html` strictly as the visual guide (layout patterns, section devices, hero/featured/latest rows expressed via the new components). Not a copy-paste; not a data change.
- If the empty backend yields empty sections, that is accepted for this phase — we are not altering data behavior.

### New static pages (hardcoded English copy, no WP)
Built as plain Next.js pages using the shared chrome + components:
- `about-us`
- `editorial-policy`
- `how-we-review`
- `responsible-gambling`
- `content-transparency`
- `privacy-policy`
- `terms-and-conditions`
- `contact-us`

These have **no** data dependency and render fully regardless of backend state. Copy is English placeholder-quality, structured and on-brand, to be refined/translated later.

---

## 6. Section 4 — Compliance (looks/static, Turkey-only)

- **No region selector** (single market). Header right-cluster holds only the primary CTA — no flag/region chip.
- **Responsible-gambling footer block:** 18+ badge + Turkey-appropriate responsible-gambling messaging/helpline (e.g. Yeşilay / national addiction support). Single static copy block — no multi-region swapping.
- Pure presentation; no client-side region state, no backend.

---

## 7. Testing & definition of done

- `pnpm build` succeeds (unchanged data path; empty backend already tolerated by the starter).
- `pnpm lint` passes.
- New static pages render in the VenusSports design system at their routes.
- Homepage renders restyled with the new chrome/components, data path untouched.
- Manual visual check against `docs/venussports-design-system.md` and `docs/venussports-landing.html` (header, footer, cards, section headings, buttons, compliance block).
- No diffs to: `docs/`, WordPress config, `plugins/`, any `getStaticProps`/`getStaticPaths`.

---

## 8. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Restyle accidentally touches data logic | Hard rule: only styles, markup, and presentational components. No query/`getStatic*` edits. |
| Homepage looks empty against fresh WP | Accepted for this phase by decision; data behavior unchanged. |
| Scope creep into betting/sport templates | Explicitly deferred to later content-backed phases. |
| English copy mistaken for final | Spec records English-now / Turkish-later; copy is placeholder-quality. |
