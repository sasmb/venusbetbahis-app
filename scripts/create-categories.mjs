#!/usr/bin/env node
/**
 * create-categories.mjs
 *
 * Creates the venussports category taxonomy in WordPress via the REST API.
 * Idempotent: existing categories (matched by slug) are updated, not duplicated.
 *
 * Usage:
 *   node --env-file=.env.local scripts/create-categories.mjs
 *
 * Required env vars (put them in .env.local):
 *   WP_USER          - a WordPress username with Admin or Editor role
 *   WP_APP_PASSWORD  - an Application Password for that user
 *                      (WP Admin -> Users -> Profile -> Application Passwords)
 *
 * Optional:
 *   WP_REST_BASE     - overrides the REST base. Defaults to the origin of
 *                      WORDPRESS_GRAPHQL_ENDPOINT + /wp-json/wp/v2
 */

const user = process.env.WP_USER;
const appPassword = (process.env.WP_APP_PASSWORD || '').replace(/\s+/g, ''); // spaces are cosmetic

if (!user || !appPassword) {
  console.error('Missing WP_USER or WP_APP_PASSWORD. Add them to .env.local and run with --env-file=.env.local');
  process.exit(1);
}

const graphql = process.env.WORDPRESS_GRAPHQL_ENDPOINT || 'https://venussports.live/graphql';
const restBase = process.env.WP_REST_BASE || `${new URL(graphql).origin}/wp-json/wp/v2`;
const categoriesUrl = `${restBase}/categories`;

const authHeader = 'Basic ' + Buffer.from(`${user}:${appPassword}`).toString('base64');

// Taxonomy: parents first (no parentSlug), then children referencing parentSlug.
const PARENTS = [
  { name: 'Sports', slug: 'sports', description: "Coverage across Turkey's biggest sports — football, basketball, volleyball, horse racing, Formula 1, and combat sports — with news, predictions, and analysis." },
  { name: 'Betting', slug: 'betting', description: 'Betting guides, tips, and IDDAA coverage to help Turkish bettors understand markets, odds, and strategies.' },
  { name: 'Match Center', slug: 'match-center', description: 'Pre-match previews and post-match recaps for the fixtures that matter, with lineups, key stats, and verdicts.' },
];

const CHILDREN = [
  { name: 'Süper Lig', slug: 'super-lig', parentSlug: 'sports', description: 'Turkish Süper Lig news, match predictions, and team analysis — from the title race to the relegation battle.' },
  { name: 'Basketball (BSL)', slug: 'basketball-bsl', parentSlug: 'sports', description: "Basketbol Süper Ligi coverage: team news, game previews, and analysis from Turkey's top basketball league." },
  { name: 'Volleyball (Sultanlar Ligi)', slug: 'volleyball-sultanlar-ligi', parentSlug: 'sports', description: "Sultanlar Ligi news, match previews, and standings from Turkey's premier women's volleyball league." },
  { name: 'Horse Racing (TJK)', slug: 'horse-racing-tjk', parentSlug: 'sports', description: 'TJK horse racing coverage with race cards, form analysis, and tips for Turkish racing fans.' },
  { name: 'Formula 1', slug: 'formula-1', parentSlug: 'sports', description: 'Formula 1 race previews, results, and analysis across the Grand Prix season.' },
  { name: 'MMA & Boxing', slug: 'mma-boxing', parentSlug: 'sports', description: 'MMA and boxing news, fight previews, and results from the biggest cards in combat sports.' },
  { name: 'Betting Guides', slug: 'betting-guides', parentSlug: 'betting', description: 'Step-by-step betting guides explaining markets, odds, and strategies for new and experienced bettors.' },
  { name: 'IDDAA & Turkey Betting', slug: 'iddaa-turkey-betting', parentSlug: 'betting', description: 'IDDAA coverage and Turkey-focused betting tips, including markets, rules, and how-to walkthroughs.' },
  { name: 'Match Previews', slug: 'match-previews', parentSlug: 'match-center', description: 'Match previews with predicted lineups, head-to-head form, and expert verdicts ahead of kickoff.' },
  { name: 'Match Recaps', slug: 'match-recaps', parentSlug: 'match-center', description: 'Match recaps breaking down results, key moments, and player performances after the final whistle.' },
];

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const msg = data?.message || res.statusText;
    throw new Error(`${method} ${url} -> ${res.status}: ${msg}`);
  }
  return data;
}

async function findBySlug(slug) {
  const data = await api('GET', `${categoriesUrl}?slug=${encodeURIComponent(slug)}`);
  return Array.isArray(data) && data.length ? data[0] : null;
}

async function upsert({ name, slug, description, parent = 0 }) {
  const existing = await findBySlug(slug);
  if (existing) {
    const updated = await api('POST', `${categoriesUrl}/${existing.id}`, { name, description, parent });
    console.log(`↻ updated  ${name}  (id ${updated.id}${parent ? `, parent ${parent}` : ''})  ${updated.link}`);
    return updated;
  }
  const created = await api('POST', categoriesUrl, { name, slug, description, parent });
  console.log(`✚ created  ${name}  (id ${created.id}${parent ? `, parent ${parent}` : ''})  ${created.link}`);
  return created;
}

async function main() {
  console.log(`REST base: ${restBase}`);
  console.log(`Auth user: ${user}\n`);

  const idBySlug = {};

  console.log('— Parents —');
  for (const p of PARENTS) {
    const cat = await upsert(p);
    idBySlug[p.slug] = cat.id;
  }

  console.log('\n— Children —');
  for (const c of CHILDREN) {
    const parentId = idBySlug[c.parentSlug];
    if (!parentId) throw new Error(`Parent "${c.parentSlug}" not found for "${c.name}"`);
    await upsert({ name: c.name, slug: c.slug, description: c.description, parent: parentId });
  }

  console.log('\nDone. 13 categories ensured (3 parents + 10 children).');
}

main().catch((e) => {
  console.error(`\n✖ ${e.message}`);
  process.exit(1);
});
