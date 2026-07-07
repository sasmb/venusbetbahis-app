#!/usr/bin/env node
// pipeline/autopilot.mjs
//
// The strategy brain for hands-off authority building. It decides WHAT to publish next and
// WHETHER it's allowed to, enforcing the "grow the right way as a new blog" rules from
// autopilot.config.json:
//   - foundation-first (E-E-A-T trust pages + authors must be live before articles),
//   - depth-first within active hubs (no spreading thin across 6 sports),
//   - fixture-freshness override,
//   - a publishing ramp sized to the domain's age,
//   - auto-publish live (with an UNVERIFIED hold) — per the owner's choice.
//
// Drafting itself needs a language model, so autopilot delegates that:
//   * Scheduled Claude session (now): Claude drafts per pipeline/RUNBOOK.md, writes a payload
//     JSON, then autopilot gates + publishes it.
//   * Headless (later): an LLM adapter writes the payload; same gate + publish path.
//
// Usage:
//   node --env-file=.env.local pipeline/autopilot.mjs plan            # what it WOULD do (safe)
//   node --env-file=.env.local pipeline/autopilot.mjs publish <payload.json> [--page ID]
//   node --env-file=.env.local pipeline/autopilot.mjs status

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { qaGate } from './lib/guardrails.mjs';
import { pagesWithStatus, getPage, updatePageState, loadState } from './lib/queue.mjs';
import { getAuthorId } from './lib/author-rotation.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CFG = JSON.parse(readFileSync(join(__dirname, 'autopilot.config.json'), 'utf8'));

const argv = process.argv.slice(2);
const cmd = argv[0];
const flags = {};
const positional = [];
for (let i = 0; i < argv.slice(1).length; i++) {
  const a = argv.slice(1)[i];
  if (a.startsWith('--')) { const [k, v] = a.slice(2).split('='); flags[k] = v ?? true; }
  else positional.push(a);
}

// ---- domain age + pacing ---------------------------------------------------
function daysLive() {
  if (!CFG.pacing.launch_date) return 0;
  return Math.floor((Date.now() - new Date(CFG.pacing.launch_date)) / 86400000);
}
function postsPerRun() {
  const d = daysLive();
  const tier = CFG.pacing.ramp.find((r) => d <= r.until_day) || CFG.pacing.ramp.at(-1);
  return tier.posts_per_run;
}
function hoursSinceLastPost() {
  const st = loadState();
  const last = st.autopilot_last_publish;
  if (!last) return Infinity;
  return (Date.now() - new Date(last)) / 3600000;
}

// ---- foundation gate -------------------------------------------------------
// We can't always reach WP from here, so foundation status is tracked in state
// (set it once the trust pages + authors are live). If unknown, we BLOCK by default
// unless FOUNDATION_LIVE=1 is passed — fail safe, not fail open.
function foundationLive() {
  if (!CFG.foundation_first.enabled) return { ok: true, why: 'foundation gate disabled' };
  if (process.env.FOUNDATION_LIVE === '1') return { ok: true, why: 'FOUNDATION_LIVE=1' };
  const st = loadState();
  if (st.foundation_live === true) return { ok: true, why: 'state.foundation_live' };
  const authorsOk = !CFG.foundation_first.require_authors || existsSync(join(__dirname, '..', 'docs', 'author-ids.json'));
  return {
    ok: false,
    why: `foundation not confirmed live. Publish the trust pages (${CFG.foundation_first.required_live_pages.join(', ')})` +
      `${CFG.foundation_first.require_authors ? ' and create authors (docs/author-ids.json ' + (authorsOk ? 'present' : 'MISSING') + ')' : ''}` +
      `, then set state.foundation_live=true (or pass FOUNDATION_LIVE=1).`,
  };
}

// ---- strategic page selection ---------------------------------------------
function selectNextPage() {
  // Fixture override wins (freshness beats queue). Live fixture data is external:
  // the caller passes it via env FIXTURE_PAGE (a keyword/slug) when a marquee match is near.
  if (CFG.strategy.fixture_override && process.env.FIXTURE_PAGE) {
    return { fixture: true, kw: process.env.FIXTURE_PAGE, hub: 'A' };
  }
  const pages = pagesWithStatus().filter((p) => !['published', 'done'].includes(p.state.status));
  const active = CFG.strategy.active_hubs;
  // depth-first: order by active-hub priority, then tier, then original queue order.
  const ordered = pages
    .filter((p) => active.includes(p.hub))
    .sort((a, b) => (active.indexOf(a.hub) - active.indexOf(b.hub)) || (a.tier - b.tier));
  return ordered[0] || null;
}

// ---- commands --------------------------------------------------------------
function cmdPlan() {
  const f = foundationLive();
  const ppr = postsPerRun();
  const gap = hoursSinceLastPost();
  console.log('\n=== AUTOPILOT PLAN ===');
  console.log(`publish mode : ${CFG.publish_mode}`);
  console.log(`domain age   : ${daysLive()} days  →  budget ${ppr} post(s)/run  (min ${CFG.pacing.min_hours_between_posts}h apart; last was ${gap === Infinity ? 'never' : gap.toFixed(1) + 'h ago'})`);
  console.log(`foundation   : ${f.ok ? '✓ live' : '✗ BLOCKED — ' + f.why}`);
  console.log(`active hubs  : ${CFG.strategy.active_hubs.join(' → ')}  (${CFG.strategy.mode})`);
  if (!f.ok) { console.log('\nAutopilot will NOT publish articles until the foundation is live.\n'); return; }
  const next = selectNextPage();
  if (!next) { console.log('\nActive hubs complete — open the next hub in autopilot.config.json.\n'); return; }
  if (next.fixture) { console.log(`\nnext (FIXTURE OVERRIDE): "${next.kw}" — write a preview/recap.\n`); return; }
  const author = getAuthorId({ category: next.hubMeta.category_slug, role: next.hubMeta.author_role });
  console.log(`\nnext page    : ${next.id}  [${next.hubMeta.name}]  T${next.tier}`);
  console.log(`  keyword    : ${next.kw}  (${next.intent}, ${next.schema})`);
  console.log(`  byline     : ${author.source === 'wordpress' ? 'WP id ' + author.authorId : author.byline + ' (in-body)'}`);
  console.log(`\nDraft it per pipeline/RUNBOOK.md → then:`);
  console.log(`  node --env-file=.env.local pipeline/autopilot.mjs publish drafts/${next.id}.json --page ${next.id}\n`);
}

async function cmdPublish() {
  const file = positional[0];
  if (!file || !existsSync(file)) { console.error('error: payload JSON not found: ' + file); process.exit(2); }
  const f = foundationLive();
  if (!f.ok) { console.error('BLOCKED (foundation): ' + f.why); process.exit(3); }
  if (hoursSinceLastPost() < CFG.pacing.min_hours_between_posts) {
    console.error(`BLOCKED (pacing): last post ${hoursSinceLastPost().toFixed(1)}h ago < min ${CFG.pacing.min_hours_between_posts}h.`);
    process.exit(4);
  }

  const page = flags.page ? getPage(flags.page) : selectNextPage();
  if (!page || page.fixture) { console.error('error: pass --page ID for a queued page.'); process.exit(2); }
  const payload = JSON.parse(readFileSync(file, 'utf8'));
  const text = payload.content || '';

  // 1) QA gate
  const corpus = readBriefs(file);
  const r = qaGate({ text, keyword: page.kw, hub: page.hub, filename: file, meta: payload.excerpt }, { corpus });
  console.log(`QA ${page.id} "${page.kw}": ${r.pass ? '✓ pass' : '✗ REJECT'}`);
  r.rejects.forEach((v) => console.log(`   ✗ [${v.rule}] ${v.detail}`));
  r.warns.forEach((v) => console.log(`   ⚠ [${v.rule}] ${v.detail}`));
  if (!r.pass) { console.error('Not published — fix rejects and re-run.'); process.exit(1); }
  if (r.warns.length) { console.error('Not published — clear WARNs first (house standard).'); process.exit(1); }

  // 2) publish-mode decision
  const mode = CFG.publish_mode;
  const hasUnverified = /UNVERIFIED/i.test(text);
  let status = 'draft';
  if (mode === 'auto_all') status = 'publish';
  else if (mode === 'auto_hold_unverified') status = hasUnverified ? 'draft' : 'publish';
  // draft mode stays draft.

  if (status === 'publish' && hasUnverified) status = 'draft'; // belt & braces
  if (status === 'publish') process.env.ALLOW_PUBLISH = '1'; // autopilot authorises live publish per owner's config

  const held = mode.startsWith('auto') && hasUnverified;
  const { createPost, getPost } = await import('./lib/wordpress.mjs');
  const author = getAuthorId({ category: page.hubMeta.category_slug, role: page.hubMeta.author_role });
  const post = await createPost({
    title: payload.title, content: text, excerpt: payload.excerpt, slug: payload.slug,
    categorySlug: page.hubMeta.category_slug, authorId: author.authorId || undefined, status,
  });
  const check = await getPost(post.id);
  updatePageState(page.id, { stage: 5, status: status === 'publish' ? 'published' : 'draft', wpId: post.id });
  if (status === 'publish') {
    const st = loadState(); st.autopilot_last_publish = new Date().toISOString();
    // persist last-publish time
    const { saveState } = await import('./lib/queue.mjs'); saveState(st);
  }
  console.log(`\n${status === 'publish' ? '✓ PUBLISHED LIVE' : (held ? '⏸ HELD as draft (UNVERIFIED fact — needs human check)' : '✓ draft created')}: WP id ${post.id}  status=${check.status}  slug=${check.slug}\n`);
}

function readBriefs(excludeFile) {
  const dir = join(__dirname, '..', 'docs', 'briefs');
  const skip = excludeFile ? String(excludeFile).split('/').pop() : null;
  const out = [];
  if (existsSync(dir)) for (const fn of readdirSync(dir).filter((x) => x.endsWith('.md'))) {
    if (fn !== skip) out.push({ id: fn, text: readFileSync(join(dir, fn), 'utf8') });
  }
  return out;
}

function cmdStatus() {
  const pages = pagesWithStatus();
  const active = CFG.strategy.active_hubs;
  for (const h of active) {
    const hp = pages.filter((p) => p.hub === h);
    const done = hp.filter((p) => ['published', 'done'].includes(p.state.status)).length;
    console.log(`Hub ${h}: ${done}/${hp.length} complete`);
  }
}

const cmds = { plan: cmdPlan, publish: cmdPublish, status: cmdStatus };
if (!cmds[cmd]) { console.log('commands: plan | publish <payload.json> [--page ID] | status'); process.exit(cmd ? 1 : 0); }
await cmds[cmd]();
