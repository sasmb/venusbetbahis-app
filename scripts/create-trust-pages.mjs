#!/usr/bin/env node
/**
 * create-trust-pages.mjs
 *
 * Creates the YMYL trust pages as WordPress PAGES (draft), under /about-us/.
 * Copy adapted from author-ecosystem trust-page-copy.md for VenusSports + the
 * Turkey market (IDDAA legality, Turkish responsible-gambling resources).
 * Idempotent: existing pages (by slug) are updated, not duplicated.
 *
 * Usage: node --env-file=.env.local scripts/create-trust-pages.mjs
 */
const user = process.env.WP_USER;
const appPassword = (process.env.WP_APP_PASSWORD || '').replace(/\s+/g, '');
const graphql = process.env.WORDPRESS_GRAPHQL_ENDPOINT || 'https://venussports.live/graphql';
const base = `${new URL(graphql).origin}/wp-json/wp/v2`;
const auth = 'Basic ' + Buffer.from(`${user}:${appPassword}`).toString('base64');

const RG = `<p><strong>Betting responsibly:</strong> IDDAA (operated by Şans Girişim) is the only state-licensed sports betting operator in Turkey. Gambling should stay entertainment, never a way to make money. If it stops being fun, step back. Free, confidential support is available from Türkiye Yeşilay (Green Crescent) and its YEDAM counselling service on <strong>ALO 115</strong> (yesilay.org.tr). 18+ only.</p>`;

const ABOUT = `
<p>VenusSports is an English-language home for Turkish sport, written for fans who follow the domestic leagues and want a betting lens on every story. We cover the Süper Lig, BSL basketball, Sultanlar Ligi volleyball, horse racing, Formula 1, and combat sports, alongside clear, honest betting guides built around IDDAA.</p>
<h2>Our Mission</h2>
<p>Give Turkish sports fans accurate previews, fast recaps, and betting context they can trust. Every article is written by a named author, carries a clear last-updated date, and is checked against our editorial standards before it goes live.</p>
<h2>Our Team</h2>
<p>Our coverage is produced by named writers and editors with experience across Turkish football, basketball, and the betting markets that surround them. You will find a byline on every article, with the author's role stated plainly.</p>
<h2>Our Standards</h2>
<p>We hold ourselves to published standards on accuracy, originality, and transparency. Read our <a href="/about-us/editorial-policy/">Editorial Policy</a> for how we fact-check, our <a href="/about-us/how-we-review/">How We Review</a> page for our operator-review methodology, and our <a href="/about-us/content-transparency/">Content Transparency</a> page for how affiliate revenue works and why it never shapes our verdicts.</p>
<h2>Betting Responsibly</h2>
<p>Betting is one lens on sport, never a guaranteed income. See our <a href="/about-us/responsible-gambling/">Responsible Gambling</a> page for the signs of problem gambling and where to get help in Turkey.</p>
${RG}`;

const EDITORIAL = `
<p>At VenusSports, we are committed to creating high-quality content worthy of our audience's trust. We have established editorial standards and guidelines that govern how every article and review is researched, written, and approved.</p>
<h2>Accuracy and Fact-Checking</h2>
<p>We adhere to a rigorous fact-checking process. Our writers verify information against credible sources before publication, evaluate each source for reputation and reliability, and use first-party information wherever possible. Match data, odds, and statistics are checked against recognised sources and dated.</p>
<h2>Originality</h2>
<p>We prohibit plagiarism in any form. Articles are written to deliver original insight, with proper citation and attribution for any external source. Our content is produced and reviewed by people, with editorial oversight on everything we publish.</p>
<h2>Transparency</h2>
<p>We work with commercial partners, but we never let money get in the way of our editorial integrity. How that works is set out in full on our <a href="/about-us/content-transparency/">Content Transparency</a> page.</p>
<h2>Topic Selection and Coverage</h2>
<p>We prioritise useful, timely, and engaging content relevant to Turkish sports fans. Fixtures, results, and betting storylines are chosen on merit, and every article goes through editorial pre-approval.</p>
<h2>Editorial Review and Approval</h2>
<p>Our editors review articles and may request rewrites to meet our standards. A named author writes each piece and a separate editor checks it, so accuracy and a consistent voice are maintained.</p>
<h2>Betting Reviews</h2>
<p>All betting and operator reviews follow this Editorial Policy. See our <a href="/about-us/how-we-review/">How We Review</a> page for the methodology behind our scores.</p>
${RG}`;

const HOWWEREVIEW = `
<p>We pride ourselves on reviewing sports betting and casino operators thoroughly, reliably, and without bias. Every review follows the same methodology so our scores are consistent and comparable. Note that IDDAA is the only state-licensed sports betting operator in Turkey; other operators we discuss are internationally licensed, and we say so plainly.</p>
<h2>Bonuses and Promotions</h2>
<p><strong>Information gathering:</strong> official operator sites, user testimonials, and industry reports. <strong>Verification:</strong> we cross-check terms, wagering requirements, and restrictions. <strong>Scoring:</strong> variety, generosity, fairness, and accessibility of offers.</p>
<h2>Payment Methods</h2>
<p><strong>Information gathering:</strong> operator documentation and user experience. <strong>Verification:</strong> we check deposit and withdrawal methods, limits, and speeds. <strong>Scoring:</strong> variety, speed, and cost.</p>
<h2>Customer Support</h2>
<p><strong>Information gathering:</strong> direct contact via live chat, email, and phone where available. <strong>Verification:</strong> response time, professionalism, and issue resolution. <strong>Scoring:</strong> availability, speed, and quality of answers.</p>
<h2>Licensing and Safety</h2>
<p><strong>Information gathering:</strong> regulator records and security signals. <strong>Verification:</strong> current and valid licences, encryption, and data protection. <strong>Scoring:</strong> jurisdiction reputation, security, and transparency. We state each operator's licence and jurisdiction honestly, including the lower player-protection level of some offshore licences.</p>
<h2>Total Score</h2>
<p>Each category is weighted by how much it affects the user. We combine the weighted scores into one overall rating using the same algorithm across every review.</p>
<h2>Our Reviewers</h2>
<p>Reviews are carried out by writers with experience of the betting markets, applying strict standards and independent judgement. Findings are published whether positive or negative, and never altered for a commercial relationship.</p>
${RG}`;

const TRANSPARENCY = `
<p>VenusSports earns revenue through affiliate partnerships with betting operators. This page explains exactly how that works and how we make sure it never influences our editorial content.</p>
<h2>How We Make Money</h2>
<p>We may earn a commission when a reader follows an affiliate link on our site and signs up or deposits with an operator. This comes at no extra cost to you.</p>
<h2>How This Does Not Affect Our Content</h2>
<ul>
<li>Operators cannot pay to appear in, or move up, our rankings.</li>
<li>We do not accept payment for positive reviews.</li>
<li>Our editorial work is independent of any commercial relationship.</li>
<li>Negative findings are published regardless of affiliate ties.</li>
</ul>
<h2>How to Identify Affiliate Links</h2>
<p>Sponsored and affiliate links carry the <code>rel="nofollow sponsored"</code> attribute in line with Google's guidelines, so they are clearly distinguishable from ordinary editorial links.</p>
<h2>Our Rating Methodology</h2>
<p>All ratings come from our standardised scoring method. See our <a href="/about-us/how-we-review/">How We Review</a> page for the full methodology.</p>
${RG}`;

const RESPONSIBLE = `
<p>Gambling should be entertaining. If it stops being fun, it is time to step back. In Turkey, IDDAA (operated by Şans Girişim) is the only state-licensed sports betting operator; please keep that in mind when you read about any other platform.</p>
<h2>Signs of Problem Gambling</h2>
<ul>
<li>Betting more than you can afford to lose.</li>
<li>Borrowing money, or selling things, to gamble.</li>
<li>Neglecting work, study, or family to gamble.</li>
<li>Feeling anxious or irritable when you are not gambling.</li>
<li>Chasing losses with bigger bets.</li>
</ul>
<h2>Tools to Stay in Control</h2>
<ul>
<li>Set deposit and loss limits, and stick to them.</li>
<li>Set time limits and take regular breaks.</li>
<li>Use self-exclusion options where available.</li>
<li>Never bet to make money or to escape stress.</li>
</ul>
<h2>Get Help in Turkey</h2>
<p>Support is free and confidential:</p>
<ul>
<li><strong>Türkiye Yeşilay Cemiyeti (Green Crescent)</strong> — yesilay.org.tr</li>
<li><strong>YEDAM (Yeşilay Counselling Centre)</strong> — <strong>ALO 115</strong>, free addiction support including behavioural and gambling addiction.</li>
</ul>
<p>If you or someone close to you is struggling, reach out today. 18+ only. Gambling carries a risk of addiction.</p>`;

const ABOUT_PAGE = { title: 'About Us', slug: 'about-us', content: ABOUT };
const CHILDREN = [
  { title: 'Editorial Policy', slug: 'editorial-policy', content: EDITORIAL },
  { title: 'How We Review', slug: 'how-we-review', content: HOWWEREVIEW },
  { title: 'Content Transparency', slug: 'content-transparency', content: TRANSPARENCY },
  { title: 'Responsible Gambling', slug: 'responsible-gambling', content: RESPONSIBLE },
];

async function api(method, url, body) {
  const res = await fetch(url, { method, headers: { Authorization: auth, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const text = await res.text();
  let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status}: ${data.message || res.statusText}`);
  return data;
}
async function findPage(slug) {
  const d = await api('GET', `${base}/pages?slug=${encodeURIComponent(slug)}&status=draft,publish&_fields=id,slug`);
  return Array.isArray(d) && d.length ? d[0] : null;
}
// Foundation trust pages must be LIVE before the autopilot will publish articles.
// Default stays 'draft' (safe); pass PUBLISH_TRUST=1 to publish them live in one run.
const TRUST_STATUS = process.env.PUBLISH_TRUST === '1' ? 'publish' : 'draft';
async function upsert({ title, slug, content, parent = 0 }) {
  const existing = await findPage(slug);
  const payload = { title, content, status: TRUST_STATUS, parent };
  if (existing) { const u = await api('POST', `${base}/pages/${existing.id}`, payload); console.log(`↻ updated  ${title}  (id ${u.id})  ${u.link}`); return u; }
  const c = await api('POST', `${base}/pages`, { slug, ...payload }); console.log(`✚ created  ${title}  (id ${c.id})  ${c.link}`); return c;
}

async function main() {
  const about = await upsert(ABOUT_PAGE);
  for (const child of CHILDREN) await upsert({ ...child, parent: about.id });
  console.log(`\nDone. 5 trust pages ensured (${TRUST_STATUS}).`);
  if (TRUST_STATUS !== 'publish') console.log('Re-run with PUBLISH_TRUST=1 to publish them live for the foundation gate.');
}
main().catch((e) => { console.error(e.message); process.exit(1); });
