# VenusSports Front-End Prep & Restyle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the VenusSports brand/design system to the existing Next.js front end and add static content pages, without changing any data-fetching or WordPress integration.

**Architecture:** Three layers, in dependency order — (1) design tokens + Inter font loaded globally; (2) restyled shared chrome + a few new purely-presentational components; (3) restyled homepage look + new fully-static pages. Data flow is untouched: WordPress-driven routes keep their existing `getStaticProps`/`getStaticPaths`; new static pages have no data dependency.

**Tech Stack:** Next.js 13.4 (pages router), React 18, SCSS modules, `react-helmet`, `react-icons`. Inter web font.

## Global Constraints

- **No data/plumbing changes.** Do not edit any `getStaticProps`, `getStaticPaths`, `getInitialProps`, GraphQL queries, `lib/*` data functions, or anything in `plugins/`.
- **WordPress stays.** No removal of WordPress integration.
- **`docs/` is untouched.** No file under `docs/` is moved, modified, or deleted. No `.DS_Store` removal anywhere.
- **`docs/venussports-landing.html` is a strict visual guide — never copy-paste from it.**
- **Market: Turkey only. No region selector.**
- **Language: English** for all UI and copy (Turkish localization is a later phase).
- **Design source of truth:** `docs/venussports-design-system.md`. All colors, spacing, radii, and component styles come from it verbatim.
- **Brand tokens (verbatim):** `--red #E81D19`, `--navy #023549`, `--red-tile #DB2925`, `--bone #F4F1EA`, `--white #FFFFFF`, `--ink-900 #0E1A22`, `--ink-600 #54616A`, `--ink-400 #8A949B`, `--line #E4E0D7`, `--live #16A36A`, `--odds #F2A33C`, `--loss #C8341C`, `--radius 8px`, `--radius-card 12px`, `--radius-pill 999px`.
- **No test harness exists** (no Jest/RTL; Playwright is an unused dep). Per-task verification is therefore `pnpm build` (compile/route check) + `pnpm lint` + a specific visual check in `pnpm dev`, not unit tests. This is a deliberate, scoped choice for visual work — do not add a test framework.

### Verification preamble (applies to every task's verify steps)

- `pnpm lint` must pass with no new errors.
- `pnpm build` must complete successfully. This assumes `https://venussports.live/graphql` is reachable (it may return empty data — that is fine). If the endpoint is unreachable, run `pnpm dev` and verify the affected routes render instead, and note it.
- Visual checks are done via `pnpm dev` (http://localhost:3000).
- Commit at the end of every task.

---

## File Structure

**Section 1 — De-brand (modify):**
- `package.json`, `README.md`, `.all-contributorsrc`, `netlify.toml`, `LICENSE`

**Section 2 — Tokens, font, components:**
- Create: `src/styles/settings/_tokens.scss`
- Modify: `src/styles/settings/__settings.scss`, `src/styles/globals.scss`, `src/pages/_document.js`
- Create components: `src/components/CategoryMarker/`, `src/components/Tag/`, `src/components/AuthorCredit/`, `src/components/ScrollToTop/`
- Modify component styles: `Nav.module.scss`, `NavListItem` (js+scss), `Header.module.scss`, `Footer` (js+scss), `Button.module.scss`, `Breadcrumbs.module.scss`, `PostCard` (js+scss), `SectionTitle.module.scss`

**Section 3 — Homepage + static pages:**
- Modify: `src/pages/index.js`, `src/styles/pages/Home.module.scss`
- Create: `src/components/StaticPage/` (DRY wrapper for static content pages)
- Create: `src/styles/pages/Static.module.scss`
- Create pages: `src/pages/about-us.js`, `editorial-policy.js`, `how-we-review.js`, `responsible-gambling.js`, `content-transparency.js`, `privacy-policy.js`, `terms-and-conditions.js`, `contact-us.js`

**Section 4 — Compliance:** folded into the Footer restyle (Task 6).

---

## Task 1: De-brand project metadata

**Files:**
- Modify: `package.json`, `README.md`, `.all-contributorsrc`, `netlify.toml`, `LICENSE`

**Interfaces:**
- Consumes: nothing
- Produces: nothing code-level (metadata only)

- [ ] **Step 1: Update `package.json` identity fields**

Change these keys (leave all `scripts`, `dependencies`, `devDependencies` exactly as-is):

```json
{
  "name": "venussports",
  "homepage": "https://venussports.live",
  "version": "0.1.0",
  "license": "MIT",
  "author": "VenusSports",
  "repository": {
    "type": "git",
    "url": "https://venussports.live"
  },
  "bugs": {
    "url": "https://venussports.live"
  }
}
```

- [ ] **Step 2: Replace `README.md` with a short project readme**

Replace the entire file contents with:

```markdown
# VenusSports

Sports & betting content for the Turkey market, built on Next.js with a headless WordPress (WPGraphQL) backend.

## Stack

- **Front end:** Next.js (pages router), React, SCSS modules
- **Content:** WordPress via WPGraphQL at `WORDPRESS_GRAPHQL_ENDPOINT`
- **Design system:** see `docs/venussports-design-system.md`

## Local development

```bash
pnpm install
pnpm dev
```

Create `.env.local` with:

```
WORDPRESS_GRAPHQL_ENDPOINT="https://venussports.live/graphql"
```

## Scripts

- `pnpm dev` — start the dev server
- `pnpm build` — production build
- `pnpm lint` — run ESLint

## Credits

Originally scaffolded from the next-wordpress-starter (MIT).
```

- [ ] **Step 3: Reset `.all-contributorsrc`**

Replace the entire file contents with:

```json
{
  "projectName": "venussports",
  "projectOwner": "venussports",
  "repoType": "git",
  "repoHost": "https://venussports.live",
  "files": ["README.md"],
  "imageSize": 100,
  "commit": false,
  "contributors": [],
  "contributorsPerLine": 7
}
```

- [ ] **Step 4: Clean `netlify.toml`**

Open `netlify.toml`, remove any line that references the starter repo, demo URL, or Colby Fayock. Keep the build/runtime configuration intact.

- [ ] **Step 5: Update `LICENSE` copyright line**

Change the copyright holder line to:

```
Copyright (c) 2026 VenusSports
```

- [ ] **Step 6: Verify**

Run: `pnpm lint`
Expected: passes (metadata files are not linted, but this confirms nothing broke).
Run: `grep -ri "colbyfayock\|spacejelly\|next-wordpress-starter" package.json README.md .all-contributorsrc netlify.toml LICENSE`
Expected: no matches (the README "next-wordpress-starter" credit line is acceptable; if it matches, that single credit line is fine).

- [ ] **Step 7: Commit**

```bash
git add package.json README.md .all-contributorsrc netlify.toml LICENSE
git commit -m "chore: de-brand starter metadata to VenusSports"
```

---

## Task 2: Design tokens + Inter font

**Files:**
- Create: `src/styles/settings/_tokens.scss`
- Modify: `src/styles/settings/__settings.scss`, `src/styles/globals.scss`, `src/pages/_document.js`

**Interfaces:**
- Consumes: nothing
- Produces: global CSS custom properties (`--red`, `--navy`, `--bone`, `--ink-900`, `--ink-600`, `--ink-400`, `--line`, `--live`, `--odds`, `--loss`, `--radius`, `--radius-card`, `--radius-pill`, `--font`, spacing `--space-1..--space-16`) available to every `.module.scss` via `var(--token)`. Later tasks consume these names verbatim.

- [ ] **Step 1: Create `src/styles/settings/_tokens.scss`**

```scss
:root {
  // Brand
  --red: #e81d19;
  --navy: #023549;
  --red-tile: #db2925;

  // Neutrals
  --bone: #f4f1ea;
  --white: #ffffff;
  --ink-900: #0e1a22;
  --ink-600: #54616a;
  --ink-400: #8a949b;
  --line: #e4e0d7;

  // Functional (status only)
  --live: #16a36a;
  --odds: #f2a33c;
  --loss: #c8341c;

  // Radius
  --radius: 8px;
  --radius-card: 12px;
  --radius-pill: 999px;

  // Spacing (8px grid)
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;

  // Type
  --font: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
}
```

- [ ] **Step 2: Import tokens in `globals.scss` (NOT `__settings.scss`)**

`_tokens.scss` contains a `:root {}` block. `__settings.scss` is `@import`-ed by ~22 `*.module.scss` files, and CSS Modules rejects `:root` as an impure selector — importing tokens there breaks the build across all of them. Import tokens in the global stylesheet instead. Leave `__settings.scss` unchanged. At the very top of `src/styles/globals.scss`, before the existing `@import "styles/settings/__settings";`, add:

```scss
// Tokens must be imported here (not in __settings.scss) because :root
// is not a pure selector and would fail CSS Modules purity checks.
@import "styles/settings/_tokens";
```

- [ ] **Step 3: Add Inter font links to `_document.js`**

In `src/pages/_document.js`, change the `render()` `<Head>` so it includes the font links alongside the existing helmet head components:

```jsx
  render() {
    return (
      <Html {...this.helmetHtmlAttrComponents}>
        <Head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800;900&display=swap"
            rel="stylesheet"
          />
          {this.helmetHeadComponents}
        </Head>
        <body {...this.helmetBodyAttrComponents}>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
```

- [ ] **Step 4: Apply font + brand base styles in `globals.scss`**

In `src/styles/globals.scss`, change the `html, body` rule and the `a` rule to:

```scss
html,
body {
  padding: 0;
  margin: 0;
  font-family: var(--font);
  background: var(--bone);
  color: var(--ink-900);
}

a {
  color: var(--red);
}
```

Add a tabular-figures utility at the end of the file:

```scss
.tabular {
  font-feature-settings: 'tnum' 1;
}
```

- [ ] **Step 5: Verify**

Run: `pnpm build`
Expected: completes successfully.
Run: `pnpm dev`, open http://localhost:3000.
Expected: body text renders in **Inter**; page background is bone (`#f4f1ea`); links render red.

- [ ] **Step 6: Commit**

```bash
git add src/styles/settings/_tokens.scss src/styles/settings/__settings.scss src/styles/globals.scss src/pages/_document.js
git commit -m "feat: add VenusSports design tokens and Inter font"
```

---

## Task 3: CategoryMarker and Tag components

**Files:**
- Create: `src/components/CategoryMarker/CategoryMarker.js`, `CategoryMarker.module.scss`, `index.js`
- Create: `src/components/Tag/Tag.js`, `Tag.module.scss`, `index.js`

**Interfaces:**
- Produces:
  - `CategoryMarker({ label })` → renders `★` + uppercase label.
  - `Tag({ children, variant })` where `variant` ∈ `'sport' | 'live' | 'excl'` (default `'sport'`).

- [ ] **Step 1: Create `CategoryMarker.module.scss`**

```scss
.cat {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.star {
  color: var(--red);
  font-size: 18px;
  line-height: 1;
}

.label {
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-900);
}
```

- [ ] **Step 2: Create `CategoryMarker.js`**

```jsx
import styles from './CategoryMarker.module.scss';

const CategoryMarker = ({ label }) => {
  return (
    <span className={styles.cat}>
      <span className={styles.star} aria-hidden="true">
        ★
      </span>
      <span className={styles.label}>{label}</span>
    </span>
  );
};

export default CategoryMarker;
```

- [ ] **Step 3: Create `CategoryMarker/index.js`**

```jsx
export { default } from './CategoryMarker';
```

- [ ] **Step 4: Create `Tag.module.scss`**

```scss
.tag {
  font-weight: 500;
  font-size: 12px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 4px 12px;
  border-radius: var(--radius-pill);
  display: inline-block;
}

.sport {
  background: var(--bone);
  color: var(--navy);
}

.live {
  background: var(--live);
  color: #fff;
}

.excl {
  background: var(--red);
  color: #fff;
}
```

- [ ] **Step 5: Create `Tag.js`**

```jsx
import styles from './Tag.module.scss';

const Tag = ({ children, variant = 'sport' }) => {
  const variantClass = styles[variant] || styles.sport;
  return <span className={`${styles.tag} ${variantClass}`}>{children}</span>;
};

export default Tag;
```

- [ ] **Step 6: Create `Tag/index.js`**

```jsx
export { default } from './Tag';
```

- [ ] **Step 7: Verify**

Run: `pnpm build`
Expected: completes successfully (new components compile even though not yet used).
Run: `pnpm lint`
Expected: passes.

- [ ] **Step 8: Commit**

```bash
git add src/components/CategoryMarker src/components/Tag
git commit -m "feat: add CategoryMarker and Tag presentational components"
```

---

## Task 4: AuthorCredit and ScrollToTop components

**Files:**
- Create: `src/components/AuthorCredit/AuthorCredit.js`, `AuthorCredit.module.scss`, `index.js`
- Create: `src/components/ScrollToTop/ScrollToTop.js`, `ScrollToTop.module.scss`, `index.js`

**Interfaces:**
- Produces:
  - `AuthorCredit({ name, role, updated })` → bone byline pill.
  - `ScrollToTop()` → fixed red button that fades in past 500px scroll and smooth-scrolls to top.

- [ ] **Step 1: Create `AuthorCredit.module.scss`**

```scss
.credit {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  background: var(--bone);
  border-radius: var(--radius-pill);
  padding: var(--space-2) var(--space-4);
  flex-wrap: wrap;
}

.name {
  font-weight: 700;
  font-size: 15px;
  color: var(--navy);
}

.role {
  background: var(--navy);
  color: #fff;
  font-weight: 500;
  font-size: 12px;
  padding: 4px 11px;
  border-radius: var(--radius-pill);
}

.date {
  font-size: 14px;
  color: var(--ink-400);
}
```

- [ ] **Step 2: Create `AuthorCredit.js`**

```jsx
import styles from './AuthorCredit.module.scss';

const AuthorCredit = ({ name, role, updated }) => {
  return (
    <span className={styles.credit}>
      <span className={styles.name}>{name}</span>
      {role && <span className={styles.role}>{role}</span>}
      {updated && <span className={styles.date}>Last updated: {updated}</span>}
    </span>
  );
};

export default AuthorCredit;
```

- [ ] **Step 3: Create `AuthorCredit/index.js`**

```jsx
export { default } from './AuthorCredit';
```

- [ ] **Step 4: Create `ScrollToTop.module.scss`**

```scss
.scrollTop {
  position: fixed;
  right: var(--space-6);
  bottom: var(--space-6);
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--red);
  color: #fff;
  border: 0;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(232, 29, 25, 0.4);
  opacity: 0;
  visibility: hidden;
  transition: all 0.25s;
  z-index: 80;
  font-size: 20px;
  line-height: 1;
}

.show {
  opacity: 1;
  visibility: visible;
}

@media (prefers-reduced-motion: reduce) {
  .scrollTop {
    transition: none;
  }
}
```

- [ ] **Step 5: Create `ScrollToTop.js`**

```jsx
import { useEffect, useState } from 'react';

import styles from './ScrollToTop.module.scss';

const ScrollToTop = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    function onScroll() {
      setShow(window.scrollY > 500);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function handleClick() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      className={`${styles.scrollTop} ${show ? styles.show : ''}`}
      onClick={handleClick}
    >
      ↑
    </button>
  );
};

export default ScrollToTop;
```

- [ ] **Step 6: Create `ScrollToTop/index.js`**

```jsx
export { default } from './ScrollToTop';
```

- [ ] **Step 7: Verify**

Run: `pnpm build`
Expected: completes successfully.
Run: `pnpm lint`
Expected: passes.

- [ ] **Step 8: Commit**

```bash
git add src/components/AuthorCredit src/components/ScrollToTop
git commit -m "feat: add AuthorCredit and ScrollToTop components"
```

---

## Task 5: Restyle Nav (sticky navy bar + pill nav + dropdowns) and Header hero

**Files:**
- Modify: `src/components/Nav/Nav.module.scss`, `src/components/NavListItem/NavListItem.module.scss`, `src/components/Header/Header.module.scss`
- Mount `ScrollToTop` in `src/components/Layout/Layout.js`

**Interfaces:**
- Consumes: tokens (Task 2), `ScrollToTop` (Task 4)
- Produces: branded top bar + page hero; no JS behavior changes to `Nav.js` (keep search + menu logic intact)

> **IMPORTANT (corrected):** `NavListItem.js` does NOT import its own `.module.scss` (the import line is commented out) and its `<li>`/`<a>` carry no class names. The dropdown `<ul>` receives `styles.navSubMenu` *from `Nav.js`*. Therefore ALL nav styling — bar, pills, and dropdown — must live in `Nav.module.scss`, targeting the real DOM with descendant selectors. `NavListItem.module.scss` stays untouched. This is the only correct mechanism given the existing template wiring.

- [ ] **Step 1: Restyle `Nav.module.scss` (bar + pills + dropdown)**

Replace the file contents with exactly this. Keep the leading `@import` line (Nav.module.scss already imports settings). The class names `nav`, `navSection`, `navName`, `navMenu`, `navSubMenu`, `navSearch`, `navSearchResults` are the ones `Nav.js` uses; the `> li` / `> li > a` / `.navSubMenu a` descendant selectors target NavListItem's classless markup:

```scss
@import "styles/settings/__settings";

.nav {
  background: var(--navy);
  position: sticky;
  top: 0;
  z-index: 50;
  border-bottom: 3px solid var(--red);
}

.navSection {
  display: flex;
  align-items: center;
  gap: var(--space-6);
  padding: var(--space-3) var(--space-6);
  max-width: 1200px;
  margin: 0 auto;
}

.navName {
  margin: 0;
  font-weight: 900;
  font-size: 20px;
  letter-spacing: -0.01em;

  a {
    color: #fff;
    text-decoration: none;
  }
}

.navMenu {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex: 1;

  > li {
    position: relative;

    > a {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: #fff;
      font-weight: 700;
      font-size: 16px;
      padding: 10px 20px;
      border-radius: var(--radius-pill);
      text-decoration: none;
      transition: background 0.15s, color 0.15s;
    }

    &:hover > a {
      background: var(--red);
      color: #fff;
    }
  }
}

.navSubMenu {
  position: absolute;
  top: calc(100% + 10px);
  left: 0;
  background: var(--white);
  border-radius: var(--radius-card);
  box-shadow: 0 12px 32px rgba(2, 53, 73, 0.18);
  min-width: 230px;
  padding: var(--space-2);
  opacity: 0;
  visibility: hidden;
  transform: translateY(-6px);
  transition: all 0.18s;
  z-index: 60;
  list-style: none;
  margin: 0;

  &::before {
    content: '';
    position: absolute;
    top: -10px;
    left: 0;
    right: 0;
    height: 10px;
  }

  a {
    display: block;
    padding: 11px 16px;
    border-radius: var(--radius);
    color: var(--navy);
    font-weight: 500;
    font-size: 15px;
    text-decoration: none;

    &:hover {
      background: var(--bone);
    }
  }
}

.navMenu > li:hover > .navSubMenu {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.navSearch {
  margin-left: auto;

  button {
    background: transparent;
    border: 0;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    padding: var(--space-2);
  }

  input[type='search'] {
    border-radius: var(--radius);
    border: 1px solid var(--line);
    height: 36px;
  }
}

.navSearchResults {
  background: var(--white);
  border-radius: var(--radius-card);
  box-shadow: 0 12px 32px rgba(2, 53, 73, 0.18);
}
```

- [ ] **Step 2: `NavListItem.module.scss` — no change**

Leave `src/components/NavListItem/NavListItem.module.scss` exactly as-is (it only contains `@import "styles/settings/__settings";` and is not imported by the JS). Do not edit `NavListItem.js`. All dropdown styling is handled by `Nav.module.scss` Step 1.

- [ ] **Step 3: Restyle `Header.module.scss` (page hero)**

Replace the contents of `src/components/Header/Header.module.scss` with:

```scss
.header {
  background: var(--bone);
  padding: var(--space-12) 0 var(--space-8);

  h1 {
    font-weight: 800;
    font-size: 34px;
    line-height: 1.1;
    color: var(--ink-900);
    margin: 0 0 var(--space-3);
  }
}
```

- [ ] **Step 4: Mount `ScrollToTop` in `Layout.js`**

In `src/components/Layout/Layout.js`, add the import and render it after `<Footer />`:

```jsx
import ScrollToTop from 'components/ScrollToTop';
```

```jsx
      <Footer />

      <ScrollToTop />
    </div>
```

- [ ] **Step 5: Verify**

Run: `pnpm build`
Expected: completes successfully.
Run: `pnpm dev`, open http://localhost:3000.
Expected: top bar is navy with a 3px red underline; brand title is white/heavy; nav items are pills that fill red on hover and reveal white dropdown panels (if the WP menu has child items); scrolling past 500px reveals the red round scroll-to-top button.

- [ ] **Step 6: Commit**

```bash
git add src/components/Nav src/components/NavListItem src/components/Header src/components/Layout
git commit -m "feat: restyle nav bar, dropdowns, and header hero to VenusSports"
```

---

## Task 6: Restyle Footer + Turkey responsible-gambling compliance block

**Files:**
- Modify: `src/components/Footer/Footer.js`, `src/components/Footer/Footer.module.scss`

**Interfaces:**
- Consumes: tokens (Task 2). Keeps the existing `useSite()` data usage unchanged.
- Produces: branded navy footer with a static, single-market (Turkey) responsible-gambling block. No region selector.

- [ ] **Step 1: Add the compliance block to `Footer.js`**

In `src/components/Footer/Footer.js`, keep the existing `hasMenu`/`footerMenu` block exactly as-is. Add a static responsible-gambling section immediately before the existing `footerLegal` `<Section>`:

```jsx
      <Section className={styles.footerCompliance}>
        <Container>
          <div className={styles.complianceRow}>
            <span className={styles.ageBadge}>18+</span>
            <p className={styles.complianceText}>
              Gambling can be addictive. Please play responsibly and only bet what you can afford to lose. If you or
              someone you know needs support with gambling, contact the Turkish Green Crescent (Yeşilay) for free,
              confidential help.
            </p>
          </div>
        </Container>
      </Section>
```

- [ ] **Step 2: Restyle `Footer.module.scss`**

Replace the file contents with (keep all existing class names: `footer`, `footerMenu`, `footerMenuColumns`, `footerMenuTitle`, `footerMenuItems`, `footerLegal`; add `footerCompliance`, `complianceRow`, `ageBadge`, `complianceText`):

```scss
.footer {
  background: var(--navy);
  color: #9fb2bc;
  padding: var(--space-12) 0 var(--space-8);

  a {
    color: #9fb2bc;
    text-decoration: none;

    &:hover {
      color: #fff;
    }
  }
}

.footerMenu {
  max-width: 1200px;
  margin: 0 auto;
}

.footerMenuColumns {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-8);

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.footerMenuTitle {
  color: #fff;
  font-size: 17px;
  font-weight: 800;
  text-transform: uppercase;
  padding-bottom: 10px;
  border-bottom: 2px solid var(--red);
  display: inline-block;
}

.footerMenuItems {
  list-style: none;
  margin: var(--space-4) 0 0;
  padding: 0;

  li {
    margin-bottom: var(--space-2);
  }
}

.footerCompliance {
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  margin-top: var(--space-8);
  padding-top: var(--space-8);
}

.complianceRow {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  max-width: 1200px;
  margin: 0 auto;
  flex-wrap: wrap;
}

.ageBadge {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid #fff;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  font-size: 13px;
}

.complianceText {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
}

.footerLegal {
  text-align: center;
  margin-top: var(--space-8);
  font-size: 14px;
}
```

- [ ] **Step 3: Verify**

Run: `pnpm build`
Expected: completes successfully.
Run: `pnpm dev`, scroll to the footer.
Expected: navy footer; red-underlined column headers; a single static 18+ responsible-gambling block with Turkey (Yeşilay) messaging; **no** region/flag selector anywhere.

- [ ] **Step 4: Commit**

```bash
git add src/components/Footer
git commit -m "feat: restyle footer with Turkey responsible-gambling compliance block"
```

---

## Task 7: Restyle Button, Breadcrumbs, PostCard, SectionTitle

**Files:**
- Modify: `src/components/Button/Button.module.scss`, `src/components/Breadcrumbs/Breadcrumbs.module.scss`, `src/components/PostCard/PostCard.js`, `src/components/PostCard/PostCard.module.scss`, `src/components/SectionTitle/SectionTitle.module.scss`

**Interfaces:**
- Consumes: tokens (Task 2), `CategoryMarker` (Task 3)
- Produces: branded button, breadcrumbs, article card, and section heading

- [ ] **Step 1: Restyle `Button.module.scss`**

Replace contents with (keep the `.button` class name used by `Button.js`):

```scss
.button {
  font: 500 14px var(--font);
  padding: 10px 18px;
  border-radius: var(--radius);
  cursor: pointer;
  border: 0;
  background: var(--red);
  color: #fff;
  text-decoration: none;
  display: inline-block;
  transition: background 0.15s;

  &:hover {
    background: #cf1814;
  }
}
```

- [ ] **Step 2: Restyle `Breadcrumbs.module.scss`**

Inspect `Breadcrumbs.js` for its class names first, then replace `Breadcrumbs.module.scss` mapping these rules onto the existing top-level class names (commonly `breadcrumbs`, `breadcrumb`):

```scss
.breadcrumbs {
  background: var(--white);
  border: 0.5px solid var(--line);
  border-radius: var(--radius-card);
  padding: 14px 20px;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
  font-size: 15px;
  list-style: none;
  margin: var(--space-4) 0;

  a {
    color: var(--navy);
    font-weight: 700;
    text-decoration: none;

    &:hover {
      color: var(--red);
    }
  }
}
```

> If `Breadcrumbs.js` uses different class names, rename the selectors to match — do not edit the JS.

- [ ] **Step 3: Add a CategoryMarker to `PostCard.js`**

Inspect `src/components/PostCard/PostCard.js`. It receives a `post` with a `categories` array. Add the marker above the card title. Add the import at the top:

```jsx
import CategoryMarker from 'components/CategoryMarker';
```

Immediately before the card's title element, insert:

```jsx
        {post.categories?.[0]?.name && <CategoryMarker label={post.categories[0].name} />}
```

> Place it inside the card's content wrapper, just above the `<Title>`/headline. Do not change any data props or the card's existing structure otherwise.

- [ ] **Step 4: Restyle `PostCard.module.scss`**

Open `src/components/PostCard/PostCard.module.scss` and update the top-level card class (inspect for its name, commonly `postCard`) to the branded card. Merge these properties into the existing card rule rather than removing unrelated rules:

```scss
.postCard {
  background: var(--white);
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  padding: var(--space-4);
  transition: transform 0.15s, box-shadow 0.15s;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 24px rgba(2, 53, 73, 0.12);
  }
}
```

- [ ] **Step 5: Restyle `SectionTitle.module.scss`**

Replace contents with (keep the `.sectionTitle` class used by `SectionTitle.js`):

```scss
.sectionTitle {
  color: var(--navy);
  font-weight: 800;
  font-size: 26px;
  line-height: 1.15;
  border-bottom: 2px solid var(--red);
  padding-bottom: 10px;
  margin-bottom: 22px;
}
```

- [ ] **Step 6: Verify**

Run: `pnpm build`
Expected: completes successfully.
Run: `pnpm dev`, open the homepage.
Expected: section headings show navy text with a red underline; any post cards show a red ★ category marker, lift on hover; buttons are red.

- [ ] **Step 7: Commit**

```bash
git add src/components/Button src/components/Breadcrumbs src/components/PostCard src/components/SectionTitle
git commit -m "feat: restyle button, breadcrumbs, post card, and section title"
```

---

## Task 8: Restyle the homepage look (data path unchanged)

**Files:**
- Modify: `src/pages/index.js`, `src/styles/pages/Home.module.scss`

**Interfaces:**
- Consumes: tokens + restyled components. **Keeps `getStaticProps` and all props exactly as-is.**
- Produces: a branded homepage layout. Use `docs/venussports-landing.html` strictly as a visual reference; do not copy markup from it.

- [ ] **Step 1: Update `Home.module.scss`**

Replace contents with:

```scss
.description {
  font-size: 18px;
  line-height: 1.6;
  color: var(--ink-600);
  max-width: 680px;
}

.posts {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-6);

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 2: Add a branded section heading to `index.js`**

In `src/pages/index.js`, keep the component signature, `getStaticProps`, `<Layout>`, `<Header>`, and the posts/pagination logic **exactly as they are**. Only change the posts section heading from the screen-reader-only `<h2 className="sr-only">Posts</h2>` to a visible branded `SectionTitle`. Add the import:

```jsx
import SectionTitle from 'components/SectionTitle';
```

Replace:

```jsx
          <h2 className="sr-only">Posts</h2>
```

with:

```jsx
          <SectionTitle>Latest articles</SectionTitle>
```

- [ ] **Step 3: Verify**

Run: `pnpm build`
Expected: completes successfully.
Run: `git diff src/pages/index.js` and confirm `getStaticProps` is byte-for-byte unchanged.
Expected: only the import line, the heading line, and (if present) styling-related JSX changed.
Run: `pnpm dev`, open the homepage.
Expected: hero in bone with heavy heading; a red-underlined "Latest articles" heading; post cards in a responsive grid (empty grid is acceptable if WP has no posts yet).

- [ ] **Step 4: Commit**

```bash
git add src/pages/index.js src/styles/pages/Home.module.scss
git commit -m "feat: restyle homepage look (data path unchanged)"
```

---

## Task 9: Static content pages (DRY wrapper + 8 pages)

**Files:**
- Create: `src/components/StaticPage/StaticPage.js`, `StaticPage.module.scss`, `index.js`
- Create: `src/styles/pages/Static.module.scss`
- Create: `src/pages/about-us.js`, `editorial-policy.js`, `how-we-review.js`, `responsible-gambling.js`, `content-transparency.js`, `privacy-policy.js`, `terms-and-conditions.js`, `contact-us.js`

**Interfaces:**
- Consumes: `Layout`, `Header`, `Section`, `Container`, `SectionTitle`, `Helmet`. No data fetching — these are fully static.
- Produces: `StaticPage({ title, description, children })` — a reusable wrapper that renders the chrome, hero, Helmet meta, and a centered content column.

- [ ] **Step 1: Create `StaticPage.module.scss`**

```scss
.content {
  max-width: 680px;
  margin: 0 auto;
  padding: var(--space-8) 0;
  font-size: 16px;
  line-height: 1.6;
  color: var(--ink-900);

  h2 {
    color: var(--navy);
    font-weight: 800;
    font-size: 22px;
    margin-top: var(--space-8);
  }

  a {
    color: var(--red);
  }
}
```

- [ ] **Step 2: Create `StaticPage.js`**

```jsx
import { Helmet } from 'react-helmet';

import useSite from 'hooks/use-site';

import Layout from 'components/Layout';
import Header from 'components/Header';
import Section from 'components/Section';
import Container from 'components/Container';

import styles from './StaticPage.module.scss';

const StaticPage = ({ title, description, children }) => {
  const { metadata = {} } = useSite();
  const { title: siteTitle } = metadata;
  const metaDescription = description || `${title} — ${siteTitle}`;

  return (
    <Layout>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={metaDescription} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={metaDescription} />
      </Helmet>

      <Header>
        <Container>
          <h1>{title}</h1>
        </Container>
      </Header>

      <Section>
        <Container>
          <div className={styles.content}>{children}</div>
        </Container>
      </Section>
    </Layout>
  );
};

export default StaticPage;
```

- [ ] **Step 3: Create `StaticPage/index.js`**

```jsx
export { default } from './StaticPage';
```

- [ ] **Step 4: Create `src/pages/about-us.js`**

```jsx
import StaticPage from 'components/StaticPage';

export default function AboutUs() {
  return (
    <StaticPage title="About Us" description="Who we are and what VenusSports covers.">
      <p>
        VenusSports is a sports and betting content publication serving readers in Turkey. We cover football, cricket,
        tennis, and the major betting markets with clear, independent analysis.
      </p>
      <h2>What we do</h2>
      <p>
        Our team produces match previews, betting guides, and sport news written for readers who want signal over noise.
      </p>
      <h2>Editorial standards</h2>
      <p>
        We follow a published editorial policy and a transparent review process. See our Editorial Policy and How We
        Review pages for details.
      </p>
    </StaticPage>
  );
}
```

- [ ] **Step 5: Create the remaining seven pages**

Create each file using the same `StaticPage` pattern as Step 4, with the title and body below. Each file is a default-exported function component that returns a `<StaticPage>` with the given `title` and the listed paragraphs/sections as children.

`src/pages/editorial-policy.js` — title `"Editorial Policy"`:
```jsx
import StaticPage from 'components/StaticPage';

export default function EditorialPolicy() {
  return (
    <StaticPage title="Editorial Policy" description="How VenusSports produces and reviews content.">
      <p>
        Every article on VenusSports is written to inform, not to mislead. We separate factual reporting from analysis
        and opinion, and we disclose any commercial relationships that could affect our coverage.
      </p>
      <h2>Accuracy</h2>
      <p>We correct errors promptly and date every update so readers can see when content last changed.</p>
      <h2>Independence</h2>
      <p>Commercial partnerships never determine our editorial verdicts.</p>
    </StaticPage>
  );
}
```

`src/pages/how-we-review.js` — title `"How We Review"`:
```jsx
import StaticPage from 'components/StaticPage';

export default function HowWeReview() {
  return (
    <StaticPage title="How We Review" description="Our methodology for reviews and ratings.">
      <p>Our reviews are based on hands-on testing and a consistent set of criteria applied to every subject.</p>
      <h2>Our criteria</h2>
      <p>We weigh usability, value, reliability, and safety, and we explain how each contributes to a final score.</p>
    </StaticPage>
  );
}
```

`src/pages/responsible-gambling.js` — title `"Responsible Gambling"`:
```jsx
import StaticPage from 'components/StaticPage';

export default function ResponsibleGambling() {
  return (
    <StaticPage title="Responsible Gambling" description="Bet responsibly. Support and guidance for readers in Turkey.">
      <p>
        Gambling should be entertainment, not a way to make money. Only bet what you can afford to lose, set limits, and
        take regular breaks. You must be 18 or older.
      </p>
      <h2>Getting help</h2>
      <p>
        If gambling is causing you harm, free and confidential support is available through the Turkish Green Crescent
        (Yeşilay). Reach out early — help works best before problems grow.
      </p>
      <h2>Warning signs</h2>
      <p>
        Chasing losses, betting more than planned, or hiding your gambling are signs to step back and seek support.
      </p>
    </StaticPage>
  );
}
```

`src/pages/content-transparency.js` — title `"Content Transparency"`:
```jsx
import StaticPage from 'components/StaticPage';

export default function ContentTransparency() {
  return (
    <StaticPage title="Content Transparency" description="How our content is created and funded.">
      <p>
        We label sponsored content clearly and disclose affiliate relationships. Editorial coverage is produced
        independently of any commercial arrangement.
      </p>
    </StaticPage>
  );
}
```

`src/pages/privacy-policy.js` — title `"Privacy Policy"`:
```jsx
import StaticPage from 'components/StaticPage';

export default function PrivacyPolicy() {
  return (
    <StaticPage title="Privacy Policy" description="How VenusSports handles your data.">
      <p>
        This page explains what information we collect, how we use it, and the choices you have. We collect only what we
        need to operate the site and never sell your personal data.
      </p>
      <h2>Contact</h2>
      <p>For privacy questions, use the details on our Contact page.</p>
    </StaticPage>
  );
}
```

`src/pages/terms-and-conditions.js` — title `"Terms and Conditions"`:
```jsx
import StaticPage from 'components/StaticPage';

export default function TermsAndConditions() {
  return (
    <StaticPage title="Terms and Conditions" description="The terms that govern use of VenusSports.">
      <p>
        By using VenusSports you agree to these terms. Content is provided for information only and does not constitute
        betting or financial advice.
      </p>
    </StaticPage>
  );
}
```

`src/pages/contact-us.js` — title `"Contact Us"`:
```jsx
import StaticPage from 'components/StaticPage';

export default function ContactUs() {
  return (
    <StaticPage title="Contact Us" description="Get in touch with the VenusSports team.">
      <p>We welcome feedback, corrections, and partnership enquiries.</p>
      <h2>Email</h2>
      <p>
        General enquiries: <a href="mailto:hello@venussports.live">hello@venussports.live</a>
      </p>
    </StaticPage>
  );
}
```

- [ ] **Step 6: Verify**

Run: `pnpm build`
Expected: completes successfully and the build output lists all eight new routes (`/about-us`, `/editorial-policy`, `/how-we-review`, `/responsible-gambling`, `/content-transparency`, `/privacy-policy`, `/terms-and-conditions`, `/contact-us`).
Run: `pnpm dev` and open each route.
Expected: each renders with the navy nav, bone hero with the page title, a centered content column in Inter, and the branded footer.

- [ ] **Step 7: Commit**

```bash
git add src/components/StaticPage src/pages/about-us.js src/pages/editorial-policy.js src/pages/how-we-review.js src/pages/responsible-gambling.js src/pages/content-transparency.js src/pages/privacy-policy.js src/pages/terms-and-conditions.js src/pages/contact-us.js
git commit -m "feat: add static content and policy pages"
```

---

## Task 10: Final verification gate

**Files:** none (verification only)

- [ ] **Step 1: Full build + lint**

Run: `pnpm lint && pnpm build`
Expected: both pass.

- [ ] **Step 2: Confirm no forbidden diffs**

Run: `git diff e93ef6b --stat -- docs/ plugins/`
Expected: no changes under `docs/` (other than the new `docs/superpowers/specs` and `docs/superpowers/plans` files) and **no** changes under `plugins/`.
Run: `git log --oneline e93ef6b..HEAD` and review that no commit touched `getStaticProps`/`getStaticPaths`/`getInitialProps` or `lib/` data functions.
Expected: confirmed — only styling, presentational components, static pages, and metadata changed.

- [ ] **Step 3: Visual smoke check**

Run: `pnpm dev` and walk the homepage + all eight static pages against `docs/venussports-design-system.md`: navy sticky nav with red accent, pill nav, red-underlined section headings, branded cards, navy footer with the 18+ Turkey compliance block, working scroll-to-top, Inter everywhere, bone background. No region selector anywhere.

- [ ] **Step 4: Final commit (if any verification fix was needed)**

```bash
git add -A
git commit -m "chore: final verification fixes for VenusSports restyle"
```
