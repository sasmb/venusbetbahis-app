#!/usr/bin/env node
/**
 * create-authors.mjs
 *
 * Creates author accounts in WordPress via the REST API.
 * Idempotent: existing users (matched by slug) are updated, not duplicated.
 *
 * Usage:
 *   node --env-file=.env.local scripts/create-authors.mjs
 *
 * Required env vars (in .env.local):
 *   WP_USER          - a WordPress ADMINISTRATOR username (creating users needs admin)
 *   WP_APP_PASSWORD  - an Application Password for that user
 *
 * Note: if the /wp-json/wp/v2/users endpoint is blocked by a security plugin
 * (HTTP 403 with an HTML body), this will fail. Whitelist that route or create
 * the users in WP Admin instead.
 */

import { randomBytes } from 'node:crypto';

const user = process.env.WP_USER;
const appPassword = (process.env.WP_APP_PASSWORD || '').replace(/\s+/g, '');

if (!user || !appPassword) {
  console.error('Missing WP_USER or WP_APP_PASSWORD. Add them to .env.local and run with --env-file=.env.local');
  process.exit(1);
}

const graphql = process.env.WORDPRESS_GRAPHQL_ENDPOINT || 'https://venussports.live/graphql';
const restBase = process.env.WP_REST_BASE || `${new URL(graphql).origin}/wp-json/wp/v2`;
const usersUrl = `${restBase}/users`;
const authHeader = 'Basic ' + Buffer.from(`${user}:${appPassword}`).toString('base64');

// Honest, English bios that describe each author's role at VenusSports rather
// than inventing past employers or credentials (safer for a YMYL/gambling site).
// LinkedIn is stored in the WP core `url` field for verification and linking-out.
// No em-dashes: the house voice avoids them so copy doesn't read as AI-generated.
const AUTHORS = [
  {
    username: 'humblejason',
    name: 'Humble Jason',
    slug: 'humble-jason',
    email: 'humblejason@venussports.live',
    role: 'Sports Writer',
    url: 'https://www.linkedin.com/in/humbe-jason-9448a5194/',
    description:
      'Humble Jason is a sports writer at VenusSports, covering the stories that matter to Turkish sports fans, from the Süper Lig title race to weekly match previews and recaps. He pairs a genuine passion for the game with a clear, reader-first style that turns fixtures, form, and analysis into coverage fans actually want to read.',
  },
  {
    username: 'samuelogbonna',
    name: 'Samuel Ogbonna',
    slug: 'samuel-ogbonna',
    email: 'samuelogbonna@venussports.live',
    role: 'Sports Betting Writer',
    url: 'https://www.linkedin.com/in/samuel-ogbonna-sohae/',
    description:
      'Samuel Ogbonna is a sports betting writer at VenusSports, focused on helping readers bet smarter. He breaks down betting markets, IDDAA tips, and strategy into clear, practical guides for new and experienced bettors alike, always prioritising responsible, well-explained advice over hype.',
  },
];

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const ct = res.headers.get('content-type') || '';
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    if (ct.includes('text/html')) {
      throw new Error(
        `${method} ${url} -> ${res.status} (HTML response: the users endpoint is blocked by a security plugin/WAF)`
      );
    }
    throw new Error(`${method} ${url} -> ${res.status}: ${data?.message || res.statusText}`);
  }
  return data;
}

async function findBySlug(slug) {
  const data = await api('GET', `${usersUrl}?slug=${encodeURIComponent(slug)}&context=edit`);
  return Array.isArray(data) && data.length ? data[0] : null;
}

async function upsert(a) {
  const fields = { name: a.name, description: a.description, url: a.url, roles: ['author'] };
  let existing = null;
  try {
    existing = await findBySlug(a.slug);
  } catch {
    /* listing may be blocked; fall through to create */
  }
  if (existing) {
    const updated = await api('POST', `${usersUrl}/${existing.id}`, fields);
    console.log(`↻ updated  ${a.name}  (id ${updated.id}, role ${a.role})  /authors/${a.slug}`);
    return updated;
  }
  const created = await api('POST', usersUrl, {
    username: a.username,
    email: a.email,
    password: randomBytes(24).toString('base64url'),
    slug: a.slug,
    ...fields,
  });
  console.log(`✚ created  ${a.name}  (id ${created.id}, role ${a.role})  /authors/${a.slug}  [email ${a.email}]`);
  return created;
}

async function main() {
  console.log(`REST base: ${restBase}\nAuth user: ${user}\n`);
  for (const a of AUTHORS) await upsert(a);
  console.log('\nDone. Authors ensured (bio + LinkedIn stored in WordPress).');
}

main().catch((e) => {
  console.error(`\n✖ ${e.message}`);
  process.exit(1);
});
