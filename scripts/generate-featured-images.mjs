#!/usr/bin/env node
/**
 * generate-featured-images.mjs
 *
 * Generates an on-brand 1200x630 featured / OG image for each draft post and
 * attaches it via the WordPress REST API. Brand-accurate (VenusSports design
 * system: navy #023549, red #E81D19, bone, Inter, star category marker), so
 * there is zero image-licensing risk.
 *
 * Usage: node --env-file=.env.local scripts/generate-featured-images.mjs
 * Requires: playwright (already a devDependency).
 */
import { chromium } from 'playwright';

const user = process.env.WP_USER;
const appPassword = (process.env.WP_APP_PASSWORD || '').replace(/\s+/g, '');
const graphql = process.env.WORDPRESS_GRAPHQL_ENDPOINT || 'https://venussports.live/graphql';
const base = `${new URL(graphql).origin}/wp-json/wp/v2`;
const auth = 'Basic ' + Buffer.from(`${user}:${appPassword}`).toString('base64');

// post id -> category eyebrow label shown on the card
const POSTS = {
  10: 'SÜPER LİG',
  11: 'VOLLEYBALL · SULTANLAR LİGİ',
  12: 'MATCH PREVIEW',
  13: 'MATCH RECAP',
  14: 'IDDAA & TURKEY BETTING',
  15: 'FORMULA 1',
  16: 'MMA & BOXING',
  17: 'BETTING GUIDE',
  18: 'BASKETBALL · BSL',
  19: 'HORSE RACING · TJK',
};

const decode = (s) =>
  (s || '')
    .replace(/&amp;/g, '&')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#8217;/g, '’')
    .replace(/&[lr]squo;/g, '’')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;/g, "'");

const esc = (s) => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function cardHTML(label, title) {
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800;900&display=swap" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:1200px;height:630px;font-family:'Inter',system-ui,sans-serif;
    background:#023549;color:#fff;overflow:hidden;position:relative}
  .accent{position:absolute;left:0;top:0;bottom:0;width:14px;background:#E81D19}
  .wrap{padding:64px 72px 56px 86px;height:100%;display:flex;flex-direction:column;justify-content:space-between}
  .top{display:flex;align-items:center;justify-content:space-between}
  .mark{font-weight:900;font-size:26px;letter-spacing:-.01em}
  .mark .v{color:#E81D19}
  .cat{display:inline-flex;align-items:center;gap:12px;margin-top:10px}
  .star{color:#E81D19;font-size:30px;line-height:1}
  .cat .label{font-weight:800;font-size:20px;letter-spacing:.10em;color:#F4F1EA}
  h1{font-weight:900;font-size:64px;line-height:1.06;letter-spacing:-.015em;max-width:1000px;
    display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
  .rule{width:120px;height:6px;background:#E81D19;border-radius:3px;margin:0 0 18px}
  .foot{display:flex;align-items:center;justify-content:space-between;color:#9FB2BC;font-weight:500;font-size:18px}
  .foot .age{display:inline-flex;align-items:center;gap:10px}
  .badge{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;
    border:2px solid #9FB2BC;border-radius:50%;font-weight:900;font-size:13px;color:#fff}
</style></head>
<body>
  <div class="accent"></div>
  <div class="wrap">
    <div>
      <div class="top">
        <div class="mark"><span class="v">Venus</span>Sports</div>
      </div>
      <div class="cat"><span class="star">★</span><span class="label">${esc(label)}</span></div>
    </div>
    <h1>${esc(title)}</h1>
    <div>
      <div class="rule"></div>
      <div class="foot">
        <span>venussports.live</span>
        <span class="age"><span class="badge">18+</span> Gamble responsibly</span>
      </div>
    </div>
  </div>
</body></html>`;
}

async function api(method, url, body, headers = {}) {
  const res = await fetch(url, {
    method,
    headers: { Authorization: auth, ...headers },
    body,
  });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status}: ${data.message || res.statusText}`);
  return data;
}

async function main() {
  if (!user || !appPassword) throw new Error('Missing WP_USER / WP_APP_PASSWORD');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

  for (const [id, label] of Object.entries(POSTS)) {
    try {
      const post = await api('GET', `${base}/posts/${id}?context=edit&_fields=id,title,slug`);
      const title = decode(post.title?.raw || post.title?.rendered || '');
      const slug = post.slug || `post-${id}`;

      await page.setContent(cardHTML(label, title), { waitUntil: 'networkidle' });
      try { await page.evaluate(() => document.fonts.ready); } catch {}
      await page.waitForTimeout(250);
      const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1200, height: 630 } });

      const media = await api('POST', `${base}/media`, png, {
        'Content-Type': 'image/png',
        'Content-Disposition': `attachment; filename="${slug}-featured.png"`,
      });
      await api('POST', `${base}/media/${media.id}`, JSON.stringify({
        alt_text: title,
        caption: 'VenusSports',
      }), { 'Content-Type': 'application/json' });
      await api('POST', `${base}/posts/${id}`, JSON.stringify({ featured_media: media.id }), {
        'Content-Type': 'application/json',
      });

      console.log(`✓ #${id} [${label}] media ${media.id} -> ${media.source_url}`);
    } catch (e) {
      console.log(`✗ #${id} FAILED: ${e.message}`);
    }
  }
  await browser.close();
  console.log('Done.');
}

main().catch((e) => { console.error(e.message); process.exit(1); });
