// pipeline/lib/guardrails.mjs
//
// The QA gate — the compliance/quality trust anchor for the VenusSports pipeline.
// Pure functions, no I/O, so they are unit-testable and deterministic. The orchestrator
// (pipeline/run.mjs) calls qaGate() at Stage 4; nothing publishes unless it passes.
//
// Every check maps to a rule in venussports-pipeline-spec.md §0 (Guardrails) and §3 (Stage 4).

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function loadConfig(path) {
  const p = path || join(__dirname, '..', 'guardrails.config.json');
  return JSON.parse(readFileSync(p, 'utf8'));
}

// Normalise Turkish text for robust matching (case + common diacritics folded).
function norm(s = '') {
  return String(s)
    // Turkish dotted/dotless I: fold the CAPITALS before toLowerCase(), because JS lowercases
    // 'İ' to 'i'+U+0307 (combining dot), which then breaks tokenization ("İddaa" -> "i","ddaa").
    .replace(/İ/g, 'i').replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/̇/g, '') // strip any leftover combining dot above
    .replaceAll('ı', 'i').replaceAll('İ', 'i')
    .replaceAll('ş', 's').replaceAll('ğ', 'g')
    .replaceAll('ç', 'c').replaceAll('ö', 'o').replaceAll('ü', 'u');
}

function tokens(s = '') {
  return norm(s).replace(/<[^>]+>/g, ' ').match(/[a-z0-9]+/g) || [];
}

// Jaccard similarity over word shingles — cheap near-duplicate detector.
export function jaccard(a = '', b = '') {
  const A = new Set(tokens(a));
  const B = new Set(tokens(b));
  if (A.size === 0 || B.size === 0) return 0;
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return inter / (A.size + B.size - inter);
}

// ---- individual checks -----------------------------------------------------

// GUARDRAIL 0a — no operator-access intent (güncel giriş / apk / mirror / etc.)
export function checkExcludedIntent(text, keyword, cfg) {
  const hay = norm(`${keyword} ${text}`);
  const hits = cfg.excluded_intent_patterns.filter((p) => hay.includes(norm(p)));
  return hits.length
    ? [{ rule: 'excluded_intent', severity: 'reject', detail: `access-intent phrase(s): ${hits.join(', ')}` }]
    : [];
}

// GUARDRAIL 0b — no unlicensed offshore brand named or linked.
export function checkExcludedBrands(text, keyword, cfg) {
  const hay = norm(`${keyword} ${text}`);
  const hits = cfg.excluded_brands.filter((b) => hay.includes(norm(b)));
  return hits.length
    ? [{ rule: 'excluded_brand', severity: 'reject', detail: `unlicensed brand(s) present: ${hits.join(', ')}` }]
    : [];
}

// Brief-level exclusion — refuse to even ingest the offshore-brand briefs by filename.
export function checkExcludedBriefFile(filename, cfg) {
  const base = String(filename || '').split('/').pop();
  return cfg.excluded_brief_files.includes(base)
    ? [{ rule: 'excluded_brief_file', severity: 'reject', detail: `blocked brief file: ${base}` }]
    : [];
}

// GUARDRAIL 0b (positive form) — if an operator is named, it must be licensed.
// Heuristic: flag common operator/"bahis sitesi" mentions that are not on the licensed list.
export function checkLicensedOnly(text, cfg) {
  const hay = norm(text);
  // Only enforce when the page actually names operators (avoids false positives on generic pages).
  const namesOperators = /(bahis sitesi|betting site|operator|bahis firmasi|bookmaker)/.test(hay);
  if (!namesOperators) return [];
  const licensed = cfg.licensed_operators_only.map(norm);
  // If excluded brands already caught, that check reports it; here we only advise.
  const mentionsLicensed = licensed.some((l) => hay.includes(l));
  return mentionsLicensed
    ? []
    : [{ rule: 'licensed_only', severity: 'warn', detail: 'names operators generically but no Turkey-licensed operator (Nesine/Misli/Bilyoner/Tuttur/Spor Toto) referenced — verify no unlicensed steer' }];
}

// GUARDRAIL 0c — YMYL: Hub B/C pages need an 18+ notice AND a Yeşilay helpline link.
export function checkYmyl(text, hub, cfg) {
  if (!cfg.ymyl.applies_to_hubs.includes(hub)) return [];
  const hay = norm(text);
  const out = [];
  const hasAge = cfg.ymyl.required_markers.age_notice.some((m) => hay.includes(norm(m)));
  const hasHelp = cfg.ymyl.required_markers.helpline.some((m) => hay.includes(norm(m)));
  if (!hasAge) out.push({ rule: 'ymyl_age', severity: 'reject', detail: 'missing 18+ notice on a Hub B/C (YMYL) page' });
  if (!hasHelp) out.push({ rule: 'ymyl_helpline', severity: 'reject', detail: 'missing Yeşilay / ALO 115 responsible-gambling link on a Hub B/C page' });
  return out;
}

// Stage-4 quality — information-gain block present (table or numbered steps).
export function checkInformationGain(text, cfg) {
  if (!cfg.quality.require_information_gain_block) return [];
  const hay = String(text || '');
  const has = cfg.quality.information_gain_signals.some((sig) => norm(hay).includes(norm(sig)));
  return has
    ? []
    : [{ rule: 'information_gain', severity: 'reject', detail: 'no functional data block (table or numbered steps) — rehash risk, fails information-gain rule' }];
}

// Stage-4 quality — thin content.
export function checkThin(text, cfg) {
  const words = tokens(text).length;
  return words < cfg.quality.min_word_count
    ? [{ rule: 'thin', severity: 'reject', detail: `thin: ${words} words < min ${cfg.quality.min_word_count}` }]
    : [];
}

// Stage-4 quality — near-duplicate vs already-published/queued corpus.
export function checkDuplicate(text, corpus = [], cfg) {
  const thresh = cfg.quality.duplicate_jaccard_threshold;
  for (const doc of corpus) {
    const sim = jaccard(text, doc.text || '');
    if (sim >= thresh) {
      return [{ rule: 'duplicate', severity: 'reject', detail: `near-duplicate of "${doc.id || 'existing'}" (jaccard ${sim.toFixed(2)} ≥ ${thresh})` }];
    }
  }
  return [];
}

// ---- voice + structure (WARN-level house standard) -------------------------

// Strip markdown/HTML to get body prose for voice checks.
function bodyText(s = '') {
  return String(s).replace(/<[^>]+>/g, ' ').replace(/[#>*_`|]/g, ' ');
}

// content-strategy.md "Write So It Doesn't Read as AI".
export function checkVoice(text, cfg) {
  const v = cfg.voice;
  if (!v) return [];
  const out = [];
  const body = bodyText(text);
  const low = norm(body);

  const bannedHits = v.banned_words.filter((w) => new RegExp(`\\b${norm(w).replace(/[-]/g, '[- ]')}\\b`).test(low));
  if (bannedHits.length) out.push({ rule: 'banned_words', severity: 'warn', detail: `AI-tell words present: ${bannedHits.join(', ')}` });

  const openerHits = (v.hollow_openers || []).filter((o) => low.includes(norm(o)));
  if (openerHits.length) out.push({ rule: 'hollow_opener', severity: 'warn', detail: `hollow opener(s): ${openerHits.join(', ')}` });

  const intHits = (v.vague_intensifiers || []).filter((o) => new RegExp(`\\b${norm(o)}\\b`).test(low));
  if (intHits.length) out.push({ rule: 'vague_intensifier', severity: 'warn', detail: `vague intensifier(s): ${intHits.join(', ')}` });

  const emCount = (body.match(/—/g) || []).length;
  if (emCount > (v.max_em_dashes ?? 2)) out.push({ rule: 'em_dash', severity: 'warn', detail: `${emCount} em-dashes (house style: commas/periods; max ${v.max_em_dashes})` });

  return out;
}

// Keyword stuffing — focus keyword density above threshold reads fake.
export function checkKeywordStuffing(text, keyword, cfg) {
  if (!keyword || !cfg.voice) return [];
  const toks = tokens(bodyText(text));
  if (!toks.length) return [];
  const kwToks = tokens(keyword);
  // count phrase occurrences by sliding window
  let count = 0;
  for (let i = 0; i + kwToks.length <= toks.length; i++) {
    if (kwToks.every((t, j) => toks[i + j] === t)) count++;
  }
  const density = (count * kwToks.length / toks.length) * 100;
  return density > (cfg.voice.max_keyword_density_pct ?? 2.5)
    ? [{ rule: 'keyword_stuffing', severity: 'warn', detail: `focus keyword density ${density.toFixed(1)}% > ${cfg.voice.max_keyword_density_pct}% (reads as stuffing)` }]
    : [];
}

// content-strategy.md "Content structure": keyword in first 50 words, >=2 H2, internal link.
export function checkStructure(text, keyword, cfg) {
  const s = cfg.structure;
  if (!s) return [];
  const out = [];

  // focus keyword in first N words
  if (keyword) {
    const firstWords = tokens(bodyText(text)).slice(0, s.focus_keyword_in_first_words).join(' ');
    const kw = tokens(keyword).join(' ');
    if (kw && !firstWords.includes(kw)) out.push({ rule: 'kw_first_words', severity: 'warn', detail: `focus keyword not in first ${s.focus_keyword_in_first_words} words` });
  }

  // H2 count (markdown ## or <h2>)
  const h2 = (text.match(/^##\s|<h2[ >]/gim) || []).length;
  if (h2 < s.min_h2) out.push({ rule: 'min_h2', severity: 'warn', detail: `${h2} H2 heading(s) < ${s.min_h2}` });

  // internal link (relative href or /posts/ link)
  if (s.require_internal_link) {
    const hasInternal = /href=["'](\/|https?:\/\/venussports\.live)/i.test(text) || /\]\((\/|https?:\/\/venussports\.live)/i.test(text);
    if (!hasInternal) out.push({ rule: 'internal_link', severity: 'warn', detail: 'no internal link to another VenusSports page' });
  }

  return out;
}

// Meta description length (pass meta separately in the publish payload).
export function checkMeta(meta, cfg) {
  const s = cfg.structure;
  if (!s || meta == null) return [];
  const len = String(meta).length;
  if (len < s.meta_min_chars || len > s.meta_max_chars)
    return [{ rule: 'meta_length', severity: 'warn', detail: `meta description ${len} chars (target ${s.meta_min_chars}–${s.meta_max_chars})` }];
  return [];
}

// ---- SEO on-page (WARN-level) — grounded in docs/seo (Google Search Central) ----

// Month names (folded to match norm(): ş→s, ğ→g, ç→c, ö→o, ü→u, ı→i), EN + TR.
const MONTH_RE = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik)/;

// docs/seo/ranking-and-search-appearance/03-byline-dates.md:
// "Add a user-visible date to the page and feature it prominently. Label your dates
//  with text like 'Publish' or 'Last updated'." A visible, labelled date helps Google
// pick the byline date shown in results.
export function checkBylineDate(text, cfg) {
  const s = cfg.seo;
  if (!s || !s.require_visible_byline_date) return [];
  const low = norm(bodyText(text));
  const hasLabel = (s.byline_date_labels || []).some((l) => low.includes(norm(l)));
  const hasDate = /\b20\d{2}\b/.test(low) || MONTH_RE.test(low);
  return hasLabel && hasDate
    ? []
    : [{ rule: 'byline_date', severity: 'warn', detail: 'no visible labelled date (e.g. "Last updated: 5 July 2026") — Google byline-date guidance (ranking/03-byline-dates)' }];
}

// docs/seo/ranking-and-search-appearance/08-image-seo.md:
// - every <img> needs descriptive alt text (missing alt is called out as "Bad");
// - filenames should be short but descriptive ("my-new-black-kitten.jpg is better than
//   IMG00023.JPG. Avoid using generic filenames like image1.jpg, pic.gif, 1.jpg").
// Only fires when the body actually contains inline <img> tags (posts that rely solely
// on the WordPress featured image set no inline <img>, so they don't false-positive).
export function checkImages(text, cfg) {
  const s = cfg.seo;
  if (!s) return [];
  const imgs = String(text || '').match(/<img\b[^>]*>/gi) || [];
  if (!imgs.length) return [];
  const out = [];

  if (s.require_img_alt) {
    const noAlt = imgs.filter((tag) => {
      const m = tag.match(/\balt\s*=\s*(["'])(.*?)\1/is);
      return !m || m[2].trim() === '';
    });
    if (noAlt.length) out.push({ rule: 'img_alt', severity: 'warn', detail: `${noAlt.length} inline <img> without descriptive alt text (ranking/08-image-seo)` });
  }

  const generic = (s.generic_image_filename_patterns || []).map((p) => new RegExp(`^(?:${p})$`, 'i'));
  if (generic.length) {
    const bad = [];
    for (const tag of imgs) {
      const m = tag.match(/\bsrc\s*=\s*(["'])(.*?)\1/i);
      if (!m || /^data:/i.test(m[2])) continue; // skip inline data URIs
      const file = m[2].split('/').pop().split('?')[0].split('#')[0];
      const stem = file.replace(/\.[a-z0-9]+$/i, '');
      if (generic.some((re) => re.test(stem))) bad.push(file);
    }
    if (bad.length) out.push({ rule: 'img_filename', severity: 'warn', detail: `generic image filename(s): ${bad.slice(0, 5).join(', ')} — use short, descriptive, hyphenated names (ranking/08-image-seo)` });
  }
  return out;
}

// ---- the gate --------------------------------------------------------------

/**
 * Run the full QA gate on a candidate page.
 * @param {object} page  { text, keyword, hub, filename?, meta? }
 * @param {object} opts  { cfg?, corpus? }  corpus = [{id, text}] for dup check
 * @returns {{ pass:boolean, rejects:object[], warns:object[], all:object[] }}
 */
export function qaGate(page, opts = {}) {
  const cfg = opts.cfg || loadConfig();
  const { text = '', keyword = '', hub = '', filename = '', meta = null } = page;
  const corpus = opts.corpus || [];

  const all = [
    // Hard compliance/quality (reject).
    ...checkExcludedBriefFile(filename, cfg),
    ...checkExcludedIntent(text, keyword, cfg),
    ...checkExcludedBrands(text, keyword, cfg),
    ...checkLicensedOnly(text, cfg),
    ...checkYmyl(text, hub, cfg),
    ...checkInformationGain(text, cfg),
    ...checkThin(text, cfg),
    ...checkDuplicate(text, corpus, cfg),
    // House voice + structure standard (warn — runbook requires fixing before publish).
    ...checkVoice(text, cfg),
    ...checkKeywordStuffing(text, keyword, cfg),
    ...checkStructure(text, keyword, cfg),
    ...checkMeta(meta, cfg),
    // On-page SEO grounded in docs/seo (Google Search Central).
    ...checkBylineDate(text, cfg),
    ...checkImages(text, cfg),
  ];

  const rejects = all.filter((v) => v.severity === 'reject');
  const warns = all.filter((v) => v.severity === 'warn');
  return { pass: rejects.length === 0, rejects, warns, all };
}
