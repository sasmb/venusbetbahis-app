#!/usr/bin/env node
/**
 * reassign-authors.mjs
 *
 * Reassigns existing PUBLISHED posts from the placeholder accounts (admin /
 * sam nexusbizz) to the real author personas, so bylines, /authors pages, and
 * the Article author.url E-E-A-T signal light up. WPGraphQL only exposes a user
 * once they own a published post, so this is the step that makes the personas
 * visible on the site.
 *
 * Reads users + posts via WPGraphQL (works), then writes the author field via
 * the WP REST posts endpoint (POST /wp-json/wp/v2/posts/{id}). Editing posts is
 * allowed; only the /users endpoint is WAF-blocked, which is why the two
 * personas must be created in WP Admin FIRST (see scripts/create-authors.mjs for
 * the exact paste-in data). If the personas are not found this script tells you
 * and exits without changing anything.
 *
 * Usage:
 *   node --env-file=.env.local scripts/reassign-authors.mjs            # dry run, prints the plan
 *   node --env-file=.env.local scripts/reassign-authors.mjs --apply    # actually writes
 *
 * Required env (in .env.local): WP_USER, WP_APP_PASSWORD (admin app password),
 * WORDPRESS_GRAPHQL_ENDPOINT.
 *
 * Mapping: betting content goes to Samuel (the betting writer), everything else
 * to Humble (the sports writer). Adjust BETTING_SLUGS / target slugs below.
 */

const APPLY = process.argv.includes('--apply');

const user = process.env.WP_USER;
const appPassword = (process.env.WP_APP_PASSWORD || '').replace(/\s+/g, '');
const graphql = process.env.WORDPRESS_GRAPHQL_ENDPOINT || 'https://venussports.live/graphql';
const restBase = process.env.WP_REST_BASE || `${new URL(graphql).origin}/wp-json/wp/v2`;

if (!user || !appPassword) {
  console.error('Missing WP_USER or WP_APP_PASSWORD. Add them to .env.local and run with --env-file=.env.local');
  process.exit(1);
}

const authHeader = 'Basic ' + Buffer.from(`${user}:${appPassword}`).toString('base64');

// Personas to assign to (slugs as set when creating them in WP Admin).
const SPORTS_AUTHOR_SLUG = 'humble-jason';
const BETTING_AUTHOR_SLUG = 'samuel-ogbonna';

// Categories that count as betting content (route to the betting writer).
const BETTING_SLUGS = ['betting-guides', 'iddaa-turkey-betting'];

async function gql(query) {
  const res = await fetch(graphql, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors).slice(0, 400));
  return json.data;
}

async function getUsers() {
  const data = await gql(`{
    users(first: 100) {
      edges { node { databaseId name slug } }
    }
  }`);
  return data.users.edges.map(({ node }) => node);
}

async function getPublishedPosts() {
  // first:1000 is plenty for this site; bump if the catalogue grows.
  const data = await gql(`{
    posts(first: 1000, where: { status: PUBLISH }) {
      edges {
        node {
          databaseId
          title
          author { node { name slug } }
          categories { nodes { slug } }
        }
      }
    }
  }`);
  return data.posts.edges.map(({ node }) => node);
}

function targetSlugFor(post) {
  const catSlugs = (post.categories?.nodes || []).map((c) => c.slug);
  const isBetting = catSlugs.some((s) => BETTING_SLUGS.includes(s) || /betting|iddaa/i.test(s));
  return isBetting ? BETTING_AUTHOR_SLUG : SPORTS_AUTHOR_SLUG;
}

async function setPostAuthor(postId, authorId) {
  const res = await fetch(`${restBase}/posts/${postId}`, {
    method: 'POST',
    headers: { Authorization: authHeader, 'Content-Type': 'application/json' },
    body: JSON.stringify({ author: authorId }),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`POST /posts/${postId} -> ${res.status} ${text.slice(0, 160)}`);
  }
}

async function main() {
  console.log(`Mode: ${APPLY ? 'APPLY (will write)' : 'DRY RUN (no changes)'}\n`);

  const users = await getUsers();
  const bySlug = (slug) => users.find((u) => u.slug === slug);
  const sports = bySlug(SPORTS_AUTHOR_SLUG);
  const betting = bySlug(BETTING_AUTHOR_SLUG);

  if (!sports || !betting) {
    console.log('Author personas not found in WordPress yet. Create them in WP Admin first:');
    if (!sports) console.log(`  - missing user with slug "${SPORTS_AUTHOR_SLUG}" (Humble Jason)`);
    if (!betting) console.log(`  - missing user with slug "${BETTING_AUTHOR_SLUG}" (Samuel Ogbonna)`);
    console.log('\nUse the paste-in data in scripts/create-authors.mjs, then re-run this script.');
    console.log(
      'Users currently visible to WPGraphQL:',
      users.map((u) => `${u.name} (${u.slug})`).join(', ') || 'none'
    );
    process.exit(0);
  }

  const targetUser = { [SPORTS_AUTHOR_SLUG]: sports, [BETTING_AUTHOR_SLUG]: betting };
  const posts = await getPublishedPosts();
  console.log(`Found ${posts.length} published post(s).\n`);

  let planned = 0;
  for (const post of posts) {
    const targetSlug = targetSlugFor(post);
    const target = targetUser[targetSlug];
    const currentSlug = post.author?.node?.slug;

    if (currentSlug === targetSlug) {
      console.log(`= "${post.title}" already by ${target.name}`);
      continue;
    }

    planned += 1;
    console.log(`> "${post.title}"  ${post.author?.node?.name || 'unknown'} -> ${target.name}`);

    if (APPLY) {
      try {
        await setPostAuthor(post.databaseId, target.databaseId);
        console.log('  done');
      } catch (e) {
        console.log(`  FAILED: ${e.message}`);
      }
    }
  }

  console.log(`\n${planned} post(s) ${APPLY ? 'reassigned' : 'would be reassigned'}.`);
  if (!APPLY && planned > 0) console.log('Re-run with --apply to write these changes.');
}

main().catch((e) => {
  console.error('Fatal:', e.message);
  process.exit(1);
});
