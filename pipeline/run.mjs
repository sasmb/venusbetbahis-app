#!/usr/bin/env node
// pipeline/run.mjs
//
// VenusSports content orchestrator (Stage 0→5, per spec §3).
//
// This is a HYBRID pipeline: deterministic code owns the parts that must be reliable
// (queue, guardrails, QA gate, publishing, logging) and Claude owns the intelligence
// parts (Semrush SERP analysis + drafting) via pipeline/RUNBOOK.md. That split is
// deliberate — see RUNBOOK.md "Why hybrid".
//
// Usage:
//   node --env-file=.env.local pipeline/run.mjs status
//   node --env-file=.env.local pipeline/run.mjs next            # show next page + its brief scaffold
//   node --env-file=.env.local pipeline/run.mjs qa <file.md> --page SB-01   # run QA gate on a draft
//   node --env-file=.env.local pipeline/run.mjs publish <file.json> --page SB-01   # QA then draft to WP
//   node --env-file=.env.local pipeline/run.mjs qa <file.md> --page SB-01 --dry-run
//
// Draft files for `qa`/`publish` are markdown/HTML bodies (qa) or a JSON payload
// { title, content, excerpt, slug } (publish). Nothing publishes without passing QA,
// and `publish` still writes status:draft unless ALLOW_PUBLISH=1.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { qaGate, loadConfig } from './lib/guardrails.mjs';
import { pagesWithStatus, nextPage, getPage, updatePageState } from './lib/queue.mjs';
import { getAuthorId } from './lib/author-rotation.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const cmd = argv[0];
// Parse flags supporting both --key=value and --key value; everything else is positional.
const flags = {};
const positional = [];
const rest = argv.slice(1);
for (let i = 0; i < rest.length; i++) {
  const a = rest[i];
  if (a.startsWith('--')) {
    const eq = a.indexOf('=');
    if (eq !== -1) {
      flags[a.slice(2, eq)] = a.slice(eq + 1);
    } else {
      const key = a.slice(2);
      const next = rest[i + 1];
      if (next && !next.startsWith('--')) { flags[key] = next; i++; }
      else flags[key] = true;
    }
  } else {
    positional.push(a);
  }
}
const pageId = flags.page;
const dryRun = !!flags['dry-run'];

function bar(p) {
  const done = ['published', 'done'].includes(p.state.status);
  const mark = done ? '✓' : p.state.status === 'draft' ? '◐' : '·';
  const kd = p.kd == null ? '—' : p.kd;
  return `  ${mark} [T${p.tier}] ${p.id.padEnd(6)} hub ${p.hub}  ${String(p.vol).padStart(9)}v  KD ${String(kd).padStart(3)}  ${p.kw}`;
}

function cmdStatus() {
  const pages = pagesWithStatus();
  const done = pages.filter((p) => ['published', 'done'].includes(p.state.status)).length;
  console.log(`\nVenusSports build queue — ${done}/${pages.length} complete\n`);
  for (const t of [1, 2, 3, 4]) {
    const tp = pages.filter((p) => p.tier === t);
    if (!tp.length) continue;
    console.log(`Tier ${t}:`);
    tp.forEach((p) => console.log(bar(p)));
    console.log('');
  }
}

// Build a Stage-0/2 brief scaffold for the next (or specified) page — the handoff Claude
// fills in during Stage 1–3 using the RUNBOOK.
function cmdNext() {
  const p = pageId ? getPage(pageId) : nextPage();
  if (!p) return console.log('Queue empty — nothing to build.');
  const author = getAuthorId({ category: p.hubMeta.category_slug, role: p.hubMeta.author_role });
  const ymyl = ['B', 'C'].includes(p.hub);
  console.log(`\n=== NEXT: ${p.id}  (${p.hubMeta.name}) ===`);
  console.log(`keyword    : ${p.kw}`);
  console.log(`intent     : ${p.intent}   schema: ${p.schema}   tier: ${p.tier}`);
  console.log(`volume/KD  : ${p.vol} / ${p.kd ?? '—'}`);
  console.log(`hub/author : ${p.hub} → role "${author.role}" → ${author.source === 'wordpress' ? 'WP id ' + author.authorId : 'in-body byline: ' + author.byline}`);
  console.log(`category   : ${p.hubMeta.category_slug}`);
  console.log(`YMYL       : ${ymyl ? 'YES — must include 18+ notice + Yeşilay/ALO 115 link' : 'no'}`);
  console.log(`\nNow follow pipeline/RUNBOOK.md Stage 1–3 for this page, then:`);
  console.log(`  node --env-file=.env.local pipeline/run.mjs qa <draft.md> --page ${p.id}\n`);
}

function corpusFromBriefsAndDrafts(excludeFile) {
  // Dup check corpus: existing briefs as text, excluding the file currently being checked
  // (so a draft can never be flagged as a near-duplicate of itself).
  const briefsDir = join(__dirname, '..', 'docs', 'briefs');
  const skip = excludeFile ? String(excludeFile).split('/').pop() : null;
  const out = [];
  if (existsSync(briefsDir)) {
    for (const f of readdirSync(briefsDir).filter((f) => f.endsWith('.md'))) {
      if (f === skip) continue;
      out.push({ id: f, text: readFileSync(join(briefsDir, f), 'utf8') });
    }
  }
  return out;
}

function cmdQa() {
  const file = positional[0];
  if (!file || !existsSync(file)) return fail(`draft file not found: ${file}`);
  const p = pageId ? getPage(pageId) : null;
  if (!p) return fail('pass --page <ID> so the gate knows the hub (YMYL) and keyword.');
  const text = readFileSync(file, 'utf8');
  const result = qaGate(
    { text, keyword: p.kw, hub: p.hub, filename: file },
    { corpus: corpusFromBriefsAndDrafts(file) },
  );
  printQa(p, file, result);
  if (result.pass && !dryRun) updatePageState(p.id, { stage: 4, status: 'qa-passed', qaFile: file });
  process.exit(result.pass ? 0 : 1);
}

async function cmdPublish() {
  const file = positional[0];
  if (!file || !existsSync(file)) return fail(`payload file not found: ${file}`);
  const p = pageId ? getPage(pageId) : null;
  if (!p) return fail('pass --page <ID>.');
  const payload = JSON.parse(readFileSync(file, 'utf8'));
  const result = qaGate(
    { text: payload.content || '', keyword: p.kw, hub: p.hub, filename: file, meta: payload.excerpt },
    { corpus: corpusFromBriefsAndDrafts(file) },
  );
  printQa(p, file, result);
  if (!result.pass) return process.exit(1);
  if (dryRun) { console.log('\n[dry-run] QA passed — would create draft in WordPress.\n'); return; }

  const { createPost, getPost } = await import('./lib/wordpress.mjs');
  const author = getAuthorId({ category: p.hubMeta.category_slug, role: p.hubMeta.author_role });
  const post = await createPost({
    title: payload.title,
    content: payload.content,
    excerpt: payload.excerpt,
    slug: payload.slug,
    categorySlug: p.hubMeta.category_slug,
    authorId: author.authorId || undefined,
    status: 'draft', // never auto-publish
  });
  const check = await getPost(post.id);
  updatePageState(p.id, { stage: 5, status: 'draft', wpId: post.id });
  console.log(`\n✓ Draft created: WP id ${post.id}  status=${check.status}  slug=${check.slug}`);
  console.log('  (human review + publish per drafts-only rule)\n');
}

// Take reviewed drafts LIVE, or SCHEDULE them staggered by the hour.
//
//   publish all now:   run.mjs schedule
//   schedule hourly:   run.mjs schedule --at 2026-07-05T09:00:00 --every 1
//   one page:          run.mjs schedule --page SB-01
//
// --at is site-LOCAL start time by default; pass --gmt to treat --at as UTC.
// --every N spaces posts N hours apart (default 1). Without --at, posts go live now.
// Requires ALLOW_PUBLISH=1 (the same drafts-only override the client enforces).
async function cmdSchedule() {
  if (process.env.ALLOW_PUBLISH !== '1') {
    return fail('publishing is gated: re-run with ALLOW_PUBLISH=1 (drafts-only rule).');
  }
  // Which drafts? A single --page, or every stage-5 page with a wpId, in tier order.
  const all = pagesWithStatus();
  const targets = (pageId ? all.filter((p) => p.id === pageId) : all)
    .filter((p) => p.state.wpId && ['draft', 'qa-passed'].includes(p.state.status));
  if (!targets.length) return fail(pageId ? `no draft with a wpId for ${pageId}` : 'no drafts with a wpId to publish.');

  const every = Number(flags.every ?? 1);
  const gmtOffsetHours = 3; // Turkey (TRT) is UTC+3, no DST. Used to convert local --at → UTC.
  let startUtc = null;
  if (flags.at) {
    const local = new Date(flags.at.replace(/Z$/, '') + (flags.gmt ? 'Z' : ''));
    if (Number.isNaN(local.getTime())) return fail(`could not parse --at "${flags.at}" (use ISO like 2026-07-05T09:00:00)`);
    // If --at is local wall-clock, shift to UTC by subtracting the TRT offset.
    startUtc = flags.gmt ? local : new Date(local.getTime() - gmtOffsetHours * 3600_000);
  }
  const mode = startUtc ? `scheduled every ${every}h from ${flags.at}${flags.gmt ? ' UTC' : ' TRT'}` : 'LIVE now';
  console.log(`\n${startUtc ? 'Scheduling' : 'Publishing'} ${targets.length} post(s) — ${mode}\n`);

  const { updatePost, getPost } = await import('./lib/wordpress.mjs');
  let i = 0;
  for (const p of targets) {
    let status = 'publish';
    let dateGmt;
    if (startUtc) {
      const when = new Date(startUtc.getTime() + i * every * 3600_000);
      // A "future" date that's already past would publish immediately — guard it.
      status = when.getTime() > Date.now() ? 'future' : 'publish';
      if (status === 'future') dateGmt = when.toISOString().replace(/\.\d+Z$/, '').replace(/Z$/, '');
    }
    if (dryRun) {
      console.log(`  [dry-run] ${p.id} (wp ${p.state.wpId}) → ${status}${dateGmt ? ' @ ' + dateGmt + ' UTC' : ''}`);
      i++;
      continue;
    }
    try {
      await updatePost(p.state.wpId, { status, dateGmt });
      const check = await getPost(p.state.wpId);
      updatePageState(p.id, { status: check.status === 'publish' ? 'published' : check.status, wpId: p.state.wpId, scheduledFor: dateGmt || undefined });
      const when = check.status === 'future' ? `  @ ${check.date_gmt} UTC` : '';
      console.log(`  ✓ ${p.id.padEnd(6)} wp ${String(p.state.wpId).padEnd(4)} → ${check.status}${when}`);
    } catch (e) {
      console.error(`  ✗ ${p.id.padEnd(6)} wp ${p.state.wpId} → ${e.message}`);
    }
    i++;
  }
  console.log('');
}

// Apply the editorial tag + internal-link maps (pipeline/lib/interlink-map.mjs) to the
// live posts. Idempotent: skips a "Related Reading" block that already exists and only
// links to PUBLISHED targets (a held draft can never become a 404 link). Tags merge onto
// whatever a post already has, so re-running never drops existing tags.
//
//   run.mjs interlink                  # tags + related links (reciprocal by default)
//   run.mjs interlink --tags           # tags only
//   run.mjs interlink --links          # related links only
//   run.mjs interlink --no-reciprocal  # don't auto-add back-links
//   run.mjs interlink --max 4          # cap links per post (default 4)
//   run.mjs interlink --dry-run
//
// Reciprocity: if the map says A→B, the command also gives B→A automatically (the
// "new posts link to old and old link back" rule). Re-running after adding a post to
// the map updates every affected post's block, so old posts gain the new back-links.
async function cmdInterlink() {
  const { TAGS, RELATED: RAW_RELATED } = await import('./lib/interlink-map.mjs');
  const { addTags, getPost, writeContent } = await import('./lib/wordpress.mjs');
  const doTags = !flags.links;   // default both; --links means links-only
  const doLinks = !flags.tags;   // default both; --tags means tags-only
  const reciprocal = !flags['no-reciprocal']; // default ON: if A→B then B→A (the "vice versa" rule)
  const MAX_LINKS = Number(flags.max ?? 4);   // cap per post so reciprocity can't balloon a list

  // Expand the hand-authored map so every link is mutual. A post keeps its authored targets
  // first (editorial priority), then gains any post that links TO it, up to MAX_LINKS. This
  // is what makes "new posts link to old AND old link back" automatic as the map grows.
  const RELATED = {};
  for (const [id, targets] of Object.entries(RAW_RELATED)) RELATED[Number(id)] = [...targets];
  if (reciprocal) {
    for (const [id, targets] of Object.entries(RAW_RELATED)) {
      for (const t of targets) {
        RELATED[t] = RELATED[t] || [];
        if (!RELATED[t].includes(Number(id))) RELATED[t].push(Number(id));
      }
    }
  }
  for (const id of Object.keys(RELATED)) RELATED[id] = RELATED[id].slice(0, MAX_LINKS);

  const decode = (s) => (s || '')
    .replace(/&amp;/g, '&').replace(/&#8211;/g, '–').replace(/&#8212;/g, '—')
    .replace(/&#8217;|&#039;|&#39;/g, '’').replace(/&#038;/g, '&').replace(/&quot;/g, '"');

  // Pre-fetch every post referenced (as source or link target) once.
  const referenced = new Set([...Object.keys(TAGS), ...Object.keys(RELATED)].map(Number));
  for (const rids of Object.values(RELATED)) rids.forEach((r) => referenced.add(r));
  const meta = {};
  for (const id of referenced) {
    try {
      const p = await getPost(id);
      // Prefer the pretty permalink built from the slug (SEO + matches the rest of the site).
      // getPost under context=edit sometimes returns the ?p=<id> form, which we avoid.
      const link = p.slug ? `https://venussports.live/${p.slug}/` : (p.link || `https://venussports.live/?p=${id}`);
      meta[id] = { status: p.status, slug: p.slug, link, title: decode(p.title?.raw || p.title?.rendered || ''), content: p.content?.raw || '' };
    } catch (e) { console.error(`  ! could not fetch post ${id}: ${e.message}`); }
  }

  // 1) Tags
  if (doTags) {
    for (const [id, names] of Object.entries(TAGS)) {
      if (!meta[id]) continue;
      if (dryRun) { console.log(`  [dry-run] tag ${id} += ${names.join(', ')}`); continue; }
      try { const merged = await addTags(Number(id), names); console.log(`  ✓ tags  ${String(id).padEnd(4)} → ${merged.length} total`); }
      catch (e) { console.error(`  ✗ tags  ${id} → ${e.message}`); }
    }
  }

  // Strip any existing Related Reading / İlgili Rehberler block (heading + its <ul>), so a
  // legacy block with broken links (old /posts/<slug> paths, links to now-held drafts) is
  // REPLACED, not left in place. Makes the command self-healing, not merely additive.
  const stripRelated = (html) =>
    html.replace(/\n?<h2>\s*(?:Related Reading|İlgili Rehberler)\s*<\/h2>\s*<ul[^>]*>[\s\S]*?<\/ul>\s*/gi, '\n');

  // A block is "good" (skip) only if it already links, with absolute pretty permalinks, to
  // EXACTLY the expected set of published targets. If the expected set changed (e.g. a new
  // reciprocal link was added), the block is rebuilt. Legacy /posts/ and ?p= forms fail too.
  const expectedSlugs = (live) => new Set(live.map((t) => meta[t].slug).filter(Boolean));
  const hasGoodBlock = (html, live) => {
    const mBlock = html.match(/<h2>\s*(?:Related Reading|İlgili Rehberler)\s*<\/h2>\s*<ul[^>]*>([\s\S]*?)<\/ul>/i);
    if (!mBlock) return false;
    const hrefs = [...mBlock[1].matchAll(/href="([^"]+)"/g)].map((x) => x[1]);
    if (!hrefs.length) return false;
    const allPretty = hrefs.every((h) => /^https:\/\/venussports\.live\/[a-z0-9][a-z0-9-]*\/$/.test(h));
    if (!allPretty) return false;
    const have = new Set(hrefs.map((h) => (h.match(/venussports\.live\/([^/]+)\//) || [])[1]));
    const want = expectedSlugs(live);
    return have.size === want.size && [...want].every((s) => have.has(s));
  };

  // 2) Related Reading — always point at PUBLISHED targets with absolute URLs.
  if (doLinks) {
    for (const [id, targets] of Object.entries(RELATED)) {
      const m = meta[id];
      if (!m) continue;
      const live = targets.filter((t) => meta[t] && meta[t].status === 'publish');
      const held = targets.filter((t) => !meta[t] || meta[t].status !== 'publish');
      if (hasGoodBlock(m.content, live)) { console.log(`  • links ${id} already up to date — skipped`); continue; }
      if (held.length) console.log(`    (post ${id}: skipped non-published target(s) ${held.join(', ')})`);
      if (!live.length) { console.log(`  • links ${id} — no published targets, skipped`); continue; }
      const items = live.map((t) => `  <li><strong>READ:</strong> <a href="${meta[t].link}">${meta[t].title}</a></li>`).join('\n');
      const heading = /[çğıöşüİ]/.test(m.title) ? 'İlgili Rehberler' : 'Related Reading';
      const section = `\n<h2>${heading}</h2>\n<ul class="readlist">\n${items}\n</ul>\n`;
      // Insert before the responsible-gambling block (Yeşilay/ALO 115), else append.
      const c = stripRelated(m.content);
      let pos = c.length;
      const anchorIdx = [c.indexOf('yesilay.org.tr'), c.indexOf('ALO 115'), c.indexOf('Yeşilay')].filter((i) => i >= 0).sort((a, b) => a - b)[0];
      if (anchorIdx != null && anchorIdx >= 0) { const bq = c.lastIndexOf('<blockquote', anchorIdx); const h2 = c.lastIndexOf('<h2', anchorIdx); pos = Math.max(bq, h2); if (pos < 0) pos = anchorIdx; }
      const updated = c.slice(0, pos) + section + c.slice(pos);
      if (dryRun) { console.log(`  [dry-run] links ${id} → ${live.length} (${live.join(', ')})`); continue; }
      try {
        await writeContent(Number(id), updated);
        console.log(`  ✓ links ${String(id).padEnd(4)} → ${live.length} related`);
      } catch (e) { console.error(`  ✗ links ${id} → ${e.message}`); }
    }
  }
  console.log('');
}

function printQa(p, file, r) {
  console.log(`\nQA GATE — ${p.id} "${p.kw}" (hub ${p.hub})  file: ${file}`);
  if (r.pass) console.log('  RESULT: ✓ PASS');
  else console.log('  RESULT: ✗ REJECT');
  for (const v of r.rejects) console.log(`   ✗ [${v.rule}] ${v.detail}`);
  for (const v of r.warns) console.log(`   ⚠ [${v.rule}] ${v.detail}`);
  console.log('');
}

function fail(msg) { console.error('error: ' + msg); process.exit(2); }

const commands = { status: cmdStatus, next: cmdNext, qa: cmdQa, publish: cmdPublish, schedule: cmdSchedule, interlink: cmdInterlink };
if (!commands[cmd]) {
  console.log('commands: status | next | qa <file> --page ID | publish <payload.json> --page ID | schedule [--page ID] [--at ISO] [--every H] [--gmt] | interlink [--tags|--links]   [--dry-run]');
  console.log('  schedule : takes reviewed drafts live (or staggered hourly with --at). Requires ALLOW_PUBLISH=1.');
  console.log('  interlink: applies the tag + Related-Reading maps (pipeline/lib/interlink-map.mjs) to live posts. Idempotent.');
  process.exit(cmd ? 1 : 0);
}
// Validate config loads before doing anything.
loadConfig();
await commands[cmd]();
