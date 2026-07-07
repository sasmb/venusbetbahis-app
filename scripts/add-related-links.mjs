#!/usr/bin/env node
/**
 * add-related-links.mjs
 *
 * Inserts a design-system "Related Reading" / READ: list into each draft, just
 * before the responsible-gambling block. Builds the internal-link cluster:
 * sport guides -> IDDAA hub (#14); World Cup preview/recap/guide cross-linked.
 * Idempotent: skips a post that already has a "Related Reading" section.
 *
 * Usage: node --env-file=.env.local scripts/add-related-links.mjs
 */
const user = process.env.WP_USER;
const appPassword = (process.env.WP_APP_PASSWORD || '').replace(/\s+/g, '');
const graphql = process.env.WORDPRESS_GRAPHQL_ENDPOINT || 'https://venussports.live/graphql';
const base = `${new URL(graphql).origin}/wp-json/wp/v2`;
const auth = 'Basic ' + Buffer.from(`${user}:${appPassword}`).toString('base64');

// post id -> related post ids (full-headline anchors, design-system READ: list)
const RELATED = {
  10: [14, 17, 13],
  11: [14, 18],
  12: [17, 13, 14],
  13: [17, 12, 10],
  14: [17, 12],
  15: [14, 16],
  16: [14, 15],
  17: [12, 13, 14],
  18: [14, 11],
  19: [14, 18],
};

const decode = (s) =>
  (s || '')
    .replace(/&amp;/g, '&').replace(/&#8211;/g, '–').replace(/&#8212;/g, '—')
    .replace(/&#8217;|&#039;|&#39;/g, "’").replace(/&quot;/g, '"');

async function api(method, url, body, headers = {}) {
  const res = await fetch(url, { method, headers: { Authorization: auth, ...headers }, body });
  const text = await res.text();
  let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status}: ${data.message || res.statusText}`);
  return data;
}

async function main() {
  const ids = Object.keys(RELATED).map(Number);
  // fetch all posts once: id, link, title, content
  const meta = {};
  for (const id of ids) {
    const p = await api('GET', `${base}/posts/${id}?context=edit&_fields=id,link,title,content`);
    meta[id] = { link: p.link, title: decode(p.title?.raw || p.title?.rendered || ''), content: p.content?.raw || '' };
  }

  for (const id of ids) {
    const { content } = meta[id];
    if (content.includes('>Related Reading<')) { console.log(`• #${id} already has Related Reading — skipped`); continue; }

    const items = RELATED[id]
      .filter((rid) => meta[rid])
      .map((rid) => `  <li><strong>READ:</strong> <a href="${meta[rid].link}">${meta[rid].title}</a></li>`)
      .join('\n');
    const section = `\n<h2>Related Reading</h2>\n<ul class="readlist">\n${items}\n</ul>\n`;

    // insert just before the responsible-gambling blockquote (contains yesilhat.gov.tr)
    const anchor = content.indexOf('yesilhat.gov.tr');
    let pos = content.length;
    if (anchor >= 0) { const bq = content.lastIndexOf('<blockquote', anchor); pos = bq >= 0 ? bq : anchor; }
    const updated = content.slice(0, pos) + section + content.slice(pos);

    await api('POST', `${base}/posts/${id}`, JSON.stringify({ content: updated }), { 'Content-Type': 'application/json' });
    console.log(`✓ #${id} added ${RELATED[id].length} related links`);
  }
  console.log('Done.');
}

main().catch((e) => { console.error(e.message); process.exit(1); });
