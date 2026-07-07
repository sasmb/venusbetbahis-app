// pipeline/lib/wordpress.mjs
//
// Thin WordPress REST client for the pipeline. Basic auth with an Application Password
// (confirmed working per CLAUDE.md / SESSION-HANDOFF). Run scripts with:
//   node --env-file=.env.local pipeline/run.mjs ...
//
// HARD RULE: createPost defaults to status:"draft". Publishing to "publish" requires an
// explicit, deliberate flag — the pipeline never auto-publishes (spec + CLAUDE.md).

const BASE = 'https://venussports.live/wp-json/wp/v2';

function authHeader() {
  const u = process.env.WP_USER;
  const p = (process.env.WP_APP_PASSWORD || '').replace(/\s+/g, '');
  if (!u || !p) throw new Error('WP_USER / WP_APP_PASSWORD missing — run with --env-file=.env.local');
  return 'Basic ' + Buffer.from(`${u}:${p}`).toString('base64');
}

async function wp(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { Authorization: authHeader(), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) throw new Error(`WP ${method} ${path} → ${res.status}: ${typeof data === 'string' ? data.slice(0, 300) : JSON.stringify(data).slice(0, 300)}`);
  return data;
}

// Resolve a category slug → id (spec: "Resolve categories by slug → id").
const _catCache = new Map();
export async function categoryIdBySlug(slug) {
  if (_catCache.has(slug)) return _catCache.get(slug);
  const cats = await wp(`/categories?slug=${encodeURIComponent(slug)}&_fields=id,slug`);
  const id = Array.isArray(cats) && cats[0] ? cats[0].id : null;
  _catCache.set(slug, id);
  return id;
}

/**
 * Create a post. DEFAULTS TO DRAFT.
 * @param {object} p { title, content, excerpt, slug, categorySlug, authorId?, featuredMedia?, status?, meta? }
 */
export async function createPost(p) {
  const status = p.status || 'draft';
  if (status === 'publish' && process.env.ALLOW_PUBLISH !== '1') {
    throw new Error('Refusing to publish: set ALLOW_PUBLISH=1 to override the drafts-only rule.');
  }
  const categories = [];
  if (p.categorySlug) {
    const cid = await categoryIdBySlug(p.categorySlug);
    if (cid) categories.push(cid);
  }
  const body = {
    title: p.title,
    content: p.content,
    excerpt: p.excerpt || '',
    slug: p.slug,
    status,
    ...(categories.length ? { categories } : {}),
    ...(p.authorId ? { author: p.authorId } : {}),
    ...(p.featuredMedia ? { featured_media: p.featuredMedia } : {}),
    ...(p.meta ? { meta: p.meta } : {}),
  };
  return wp('/posts', { method: 'POST', body });
}

// --- Tags ---------------------------------------------------------------
// Slugify the way WordPress does for tag names (lowercase, Turkish letters folded to
// ASCII, spaces → hyphens) so we can look up an existing tag before creating a new one.
function tagSlug(name) {
  const map = { ç: 'c', ğ: 'g', ı: 'i', İ: 'i', ö: 'o', ş: 's', ü: 'u' };
  return String(name).trim().toLowerCase()
    .replace(/[çğıİöşü]/g, (c) => map[c] || c)
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

const _tagCache = new Map();
// Resolve a tag NAME → id, creating the tag if it doesn't exist. Reuses an existing tag
// (matched by slug) so we never duplicate e.g. "IDDAA".
export async function resolveTag(name) {
  const slug = tagSlug(name);
  if (_tagCache.has(slug)) return _tagCache.get(slug);
  const found = await wp(`/tags?slug=${encodeURIComponent(slug)}&_fields=id,slug`);
  let id = Array.isArray(found) && found[0] ? found[0].id : null;
  if (!id) {
    const created = await wp('/tags', { method: 'POST', body: { name, slug } });
    id = created.id;
  }
  _tagCache.set(slug, id);
  return id;
}

// Merge the given tag names onto a post (resolving/creating each), preserving any tags
// already on the post. Returns the final tag id list.
export async function addTags(postId, names) {
  const ids = [];
  for (const n of names) ids.push(await resolveTag(n));
  const current = await wp(`/posts/${postId}?context=edit&_fields=tags`);
  const merged = Array.from(new Set([...(current.tags || []), ...ids]));
  await wp(`/posts/${postId}`, { method: 'POST', body: { tags: merged } });
  return merged;
}

/**
 * Update an existing post — used to take a reviewed draft LIVE or SCHEDULE it.
 * Publishing (status "publish") or scheduling (status "future") requires ALLOW_PUBLISH=1,
 * the same explicit override createPost uses, so nothing goes live by accident.
 *
 * @param {number} id  WordPress post id (the draft's wpId)
 * @param {object} p   { status?, dateGmt?, title?, slug?, excerpt?, content?, categorySlug? }
 *   - status: "publish" (live now) | "future" (scheduled) | "draft" | "pending"
 *   - dateGmt: ISO 8601 UTC string (no timezone suffix, e.g. "2026-07-05T09:00:00").
 *              Required when status is "future"; WordPress needs a future date_gmt to
 *              honour the schedule. Ignored for other statuses.
 *   - title/slug/excerpt/content: edit the post's fields (used to refresh stale content).
 *   - categorySlug: move the post to a different category (resolved slug → id).
 */
export async function updatePost(id, p = {}) {
  const status = p.status;
  if ((status === 'publish' || status === 'future') && process.env.ALLOW_PUBLISH !== '1') {
    throw new Error(`Refusing to ${status === 'future' ? 'schedule' : 'publish'} post ${id}: set ALLOW_PUBLISH=1 to override the drafts-only rule.`);
  }
  const body = {};
  if (status) body.status = status;
  if (p.dateGmt) {
    // date_gmt drives scheduling unambiguously in UTC; strip any trailing Z WP won't accept.
    body.date_gmt = String(p.dateGmt).replace(/Z$/, '');
  }
  if (p.title != null) body.title = p.title;
  if (p.slug != null) body.slug = p.slug;
  if (p.excerpt != null) body.excerpt = p.excerpt;
  if (p.content != null) body.content = p.content;
  if (p.categorySlug) {
    const cid = await categoryIdBySlug(p.categorySlug);
    if (cid) body.categories = [cid];
  }
  return wp(`/posts/${id}`, { method: 'POST', body });
}

// Overwrite a post's body HTML (used by the interlink command to insert Related Reading).
// Content-only — does not touch status, so it can never accidentally publish/unpublish.
export async function writeContent(id, content) {
  return wp(`/posts/${id}`, { method: 'POST', body: { content } });
}

// Read a draft back for verification (spec gotcha: always verify after write).
export async function getPost(id) {
  return wp(`/posts/${id}?context=edit&_fields=id,status,date,date_gmt,title,slug,categories,author,featured_media,content`);
}

export async function listDrafts() {
  return wp('/posts?status=draft&per_page=100&_fields=id,title,slug,categories');
}
