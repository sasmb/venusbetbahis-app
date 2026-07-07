// pipeline/test/guardrails.test.mjs
// Run: node pipeline/test/guardrails.test.mjs
// No test framework — plain assertions so it runs anywhere and exits non-zero on failure.

import assert from 'node:assert/strict';
import { qaGate, jaccard, loadConfig, checkVoice, checkStructure, checkKeywordStuffing, checkBylineDate, checkImages } from '../lib/guardrails.mjs';

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; console.log(`  ✓ ${name}`); }
  catch (e) { fail++; console.log(`  ✗ ${name}\n      ${e.message}`); }
}

const cfg = loadConfig();

// A clean Hub B page: has steps (info-gain), 18+, Yeşilay, licensed operator, long enough.
const cleanBody = `
# İddaa Nasıl Oynanır (2026 Rehberi)
İddaa, Türkiye'de lisanslı spor bahis ürünüdür. İşte adım adım nasıl oynanır.
1. Lisanslı bir kanal seçin (Nesine, Misli, Bilyoner, Tuttur).
2. Bir spor ve karşılaşma seçin.
3. Bahis türünü belirleyin ve kuponu oluşturun.
4. Oranları ve olası kazancı kontrol edin.
${'Bu rehber tamamen bilgilendirme amaçlıdır ve oyuncuları korumayı hedefler. '.repeat(90)}
18+ · Sorumlu oyun. Yardım için Yeşilay ALO 115 (yesilay.org.tr).
`;

t('clean Hub B page passes', () => {
  const r = qaGate({ text: cleanBody, keyword: 'iddaa nasıl oynanır', hub: 'B' }, { cfg });
  assert.equal(r.pass, true, JSON.stringify(r.rejects));
});

t('access-intent keyword is rejected', () => {
  const r = qaGate({ text: cleanBody, keyword: 'venusbet güncel giriş', hub: 'B' }, { cfg });
  assert.equal(r.pass, false);
  assert.ok(r.rejects.some((v) => v.rule === 'excluded_intent'));
});

t('offshore brand in body is rejected', () => {
  const r = qaGate({ text: cleanBody + '\nPashabet öneririz.', keyword: 'iddaa nasıl oynanır', hub: 'B' }, { cfg });
  assert.equal(r.pass, false);
  assert.ok(r.rejects.some((v) => v.rule === 'excluded_brand'));
});

t('blocked brief filename is rejected', () => {
  const r = qaGate({ text: cleanBody, keyword: 'iddaa nasıl oynanır', hub: 'B', filename: 'docs/briefs/2026-06-30-pashabet-review.md' }, { cfg });
  assert.equal(r.pass, false);
  assert.ok(r.rejects.some((v) => v.rule === 'excluded_brief_file'));
});

t('Hub B page missing 18+/Yeşilay is rejected', () => {
  const noYmyl = cleanBody.replace('18+ · Sorumlu oyun. Yardım için Yeşilay ALO 115 (yesilay.org.tr).', '');
  const r = qaGate({ text: noYmyl, keyword: 'iddaa nasıl oynanır', hub: 'B' }, { cfg });
  assert.equal(r.pass, false);
  assert.ok(r.rejects.some((v) => v.rule === 'ymyl_age' || v.rule === 'ymyl_helpline'));
});

t('same content on Hub A (non-YMYL) does NOT require 18+/Yeşilay', () => {
  const noYmyl = cleanBody.replace('18+ · Sorumlu oyun. Yardım için Yeşilay ALO 115 (yesilay.org.tr).', '');
  const r = qaGate({ text: noYmyl, keyword: 'süper lig gol krallığı', hub: 'A' }, { cfg });
  // may still pass or fail on other checks, but must NOT have a ymyl reject
  assert.ok(!r.rejects.some((v) => v.rule.startsWith('ymyl')));
});

t('page with no table/steps fails information-gain', () => {
  const prose = `İddaa hakkında genel bilgi. ${'Bu bir düz metin paragrafıdır ve veri bloğu içermez. '.repeat(50)} 18+ Yeşilay ALO 115 yesilay.org.tr`;
  const r = qaGate({ text: prose, keyword: 'iddaa oran nedir', hub: 'B' }, { cfg });
  assert.equal(r.pass, false);
  assert.ok(r.rejects.some((v) => v.rule === 'information_gain'));
});

t('thin content is rejected', () => {
  const thin = `1. adım bir\n2. adım iki\n18+ Yeşilay ALO 115 yesilay.org.tr`;
  const r = qaGate({ text: thin, keyword: 'iddaa nasıl oynanır', hub: 'B' }, { cfg });
  assert.equal(r.pass, false);
  assert.ok(r.rejects.some((v) => v.rule === 'thin'));
});

t('near-duplicate is rejected', () => {
  const r = qaGate(
    { text: cleanBody, keyword: 'iddaa nasıl oynanır', hub: 'B' },
    { cfg, corpus: [{ id: 'existing', text: cleanBody }] },
  );
  assert.equal(r.pass, false);
  assert.ok(r.rejects.some((v) => v.rule === 'duplicate'));
});

t('jaccard: identical=1, disjoint=0', () => {
  assert.equal(jaccard('a b c', 'a b c'), 1);
  assert.equal(jaccard('a b c', 'x y z'), 0);
});

t('diacritic folding catches güncel giriş variants', () => {
  const r = qaGate({ text: cleanBody, keyword: 'guncel giris adresi', hub: 'B' }, { cfg });
  assert.equal(r.pass, false);
  assert.ok(r.rejects.some((v) => v.rule === 'excluded_intent'));
});

t('banned AI words flagged as warn', () => {
  const w = checkVoice('We leverage a comprehensive, transformative approach.', cfg);
  assert.ok(w.some((v) => v.rule === 'banned_words' && v.severity === 'warn'));
});

t('em-dash overuse flagged', () => {
  const w = checkVoice('One — two — three — four dashes here.', cfg);
  assert.ok(w.some((v) => v.rule === 'em_dash'));
});

t('missing H2 + internal link flagged as warn (not reject)', () => {
  const w = checkStructure('Some prose with no headings and no links at all.', 'iddaa', cfg);
  assert.ok(w.some((v) => v.rule === 'min_h2'));
  assert.ok(w.some((v) => v.rule === 'internal_link'));
  assert.ok(w.every((v) => v.severity === 'warn'));
});

t('keyword stuffing flagged', () => {
  const stuffed = 'iddaa iddaa iddaa iddaa iddaa oyun oyun.';
  const w = checkKeywordStuffing(stuffed, 'iddaa', cfg);
  assert.ok(w.some((v) => v.rule === 'keyword_stuffing'));
});

t('warns never flip pass to false', () => {
  // clean body (passes rejects) but with a banned word → still passes the gate
  const r = qaGate({ text: cleanBody + ' We leverage this.', keyword: 'iddaa nasıl oynanır', hub: 'B' }, { cfg });
  assert.equal(r.pass, true);
  assert.ok(r.warns.some((v) => v.rule === 'banned_words'));
});

// --- SEO on-page checks (docs/seo) ------------------------------------------

t('byline date: labelled visible date passes', () => {
  const w = checkBylineDate('<p><strong>By Emre Demir</strong> · Last updated: 5 July 2026</p><p>Body.</p>', cfg);
  assert.equal(w.length, 0);
});

t('byline date: Turkish "Güncellendi" + year passes', () => {
  const w = checkBylineDate('<p>Güncellendi: 5 Temmuz 2026</p>', cfg);
  assert.equal(w.length, 0);
});

t('byline date: no visible date is a warn', () => {
  const w = checkBylineDate('<p>By Emre Demir, Senior Sports Writer</p><p>Body with no date.</p>', cfg);
  assert.ok(w.some((v) => v.rule === 'byline_date' && v.severity === 'warn'));
});

t('images: <img> missing alt is a warn', () => {
  const w = checkImages('<p>x</p><img src="/wp-content/galatasaray-osimhen.webp">', cfg);
  assert.ok(w.some((v) => v.rule === 'img_alt' && v.severity === 'warn'));
});

t('images: empty alt="" is a warn', () => {
  const w = checkImages('<img src="/img/super-lig-table.webp" alt="   ">', cfg);
  assert.ok(w.some((v) => v.rule === 'img_alt'));
});

t('images: generic filename (IMG_1234.jpg) is a warn', () => {
  const w = checkImages('<img src="/uploads/IMG_1234.jpg" alt="a match photo">', cfg);
  assert.ok(w.some((v) => v.rule === 'img_filename'));
});

t('images: descriptive filename + alt passes clean', () => {
  const w = checkImages('<img src="/uploads/galatasaray-osimhen-super-lig.webp" alt="Victor Osimhen in a Galatasaray shirt">', cfg);
  assert.equal(w.length, 0);
});

t('images: no inline <img> → no image warns (featured-image-only posts)', () => {
  const w = checkImages('<p>A post that relies only on the WordPress featured image.</p>', cfg);
  assert.equal(w.length, 0);
});

t('images: descriptive stem containing "image" (imagery) is not falsely flagged', () => {
  const w = checkImages('<img src="/uploads/turkish-imagery-guide.webp" alt="an illustrated guide">', cfg);
  assert.ok(!w.some((v) => v.rule === 'img_filename'));
});

t('İ-initial keyword IS found in first 50 words (Turkish capital I fold)', () => {
  const body = '<h2>a</h2><h2>b</h2>İddaa nasıl oynanır sorusunu bu rehberde adım adım anlatıyoruz. <a href="/x">iç bağlantı</a>';
  const w = checkStructure(body, 'iddaa nasıl oynanır', cfg);
  assert.ok(!w.some((v) => v.rule === 'kw_first_words'), JSON.stringify(w));
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
