import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Link from 'next/link';

import useSite from 'hooks/use-site';
import { getPaginatedPosts } from 'lib/posts';
import { WebsiteJsonLd, LogoJsonLd } from 'lib/json-ld';
import { REVALIDATE_CONTENT } from 'lib/isr';

import Nav from 'components/Nav';
import Footer from 'components/Footer';

// Homepage ported from docs/venusbetbahis-landing.html, faithful to the design
// system, wired to real WordPress posts + the VenusBetBahis category taxonomy.

const CHIPS = [
  'Tümü',
  'Süper Lig',
  'Basketbol',
  'Voleybol',
  'IDDAA',
  'Formula 1',
  'MMA & Boks',
  'At Yarışı',
  'Rehberler',
];

function stripHtml(s = '') {
  return s
    .replace(/<[^>]*>/g, '')
    .replace(/&hellip;/g, '…')
    .replace(/&amp;/g, '&')
    .replace(/\[&hellip;\]/g, '…')
    .trim();
}
function fmtDate(d) {
  if (!d) return '';
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}
const catOf = (p) => p?.categories?.[0]?.name || 'Haberler';
const authorOf = (p) => p?.author?.name || 'VenusBetBahis';

export default function Home({ posts = [] }) {
  const { metadata = {}, homepage = 'https://www.venusbetbahis.com' } = useSite();
  const { title = 'VenusBetBahis' } = metadata;
  // This IS the site root, so the canonical must always be the homepage itself.
  // Deriving it from router.asPath produced `${homepage}/index/` (a URL that
  // doesn't exist) because the Pages-Router index route reports asPath as
  // `/index` under trailingSlash. Pin it to the trailing-slash root instead.
  const canonical = `${homepage}/`;
  const ogImage = `${homepage}/android-chrome-512x512.png`;
  const pageTitle = 'VenusBetBahis: Türk Spor Haberleri, Tahminler ve Bahis İpuçları';
  const pageDesc =
    'VenusBetBahis: her maç, tek adreste. Süper Lig, basketbol, voleybol ve daha fazlasında maç önizlemeleri, uzman tahminleri ve dürüst IDDAA bahis ipuçları.';

  const [chip, setChip] = useState(0);
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const featured = posts[0];
  const latest = posts.slice(1, 4);
  const cards = posts.slice(0, 4);

  return (
    <div className="vs-home">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={canonical} />
        {/* Turkish-audience signals. This page uses its own Helmet (not Layout),
            so it must set og:locale + hreflang itself. hreflang points at the
            same canonical URL, per Google's self-reference requirement. */}
        <link rel="alternate" hrefLang="tr-TR" href={canonical} />
        <link rel="alternate" hrefLang="x-default" href={canonical} />
        <meta property="og:locale" content="tr_TR" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="VenusBetBahis" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={ogImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDesc} />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="manifest" href="/site.webmanifest" />
      </Helmet>
      <WebsiteJsonLd siteTitle={title} />
      <LogoJsonLd siteTitle={title} />

      {/* HEADER: shared site header (with the live-score ticker on the homepage) */}
      <Nav showTicker />

      <main id="main">
        {/* BREADCRUMBS */}
        <div className="crumbs-wrap">
          <div className="wrap">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/">Ana Sayfa</Link>
              <span className="sep">›</span>
              <span className="current">Spor Haberleri, Tahminler ve Bahis İpuçları</span>
            </nav>
          </div>
        </div>

        {/* HERO */}
        <section className="hero">
          <div className="wrap">
            <p className="label">Her maç. Tek adres.</p>
            <h1 className="display">
              Düdük çalmadan önce
              <br />
              oyunu <span className="em">tanı.</span>
            </h1>
            <p className="lead">
              Önem taşıyan her Türk sporunda maç önizlemeleri, uzman tahminleri ve dürüst IDDAA bahis ipuçları.
            </p>
            <div className="hero-actions">
              <Link href="/categories/betting-guides/" className="btn btn-primary btn-lg">
                Günün ipuçları
              </Link>
              <Link href="/posts/" className="btn btn-outline btn-lg">
                Son haberler
              </Link>
            </div>
            <div className="stats">
              <div className="stat">
                <div className="n tnum">
                  10<span className="red">+</span>
                </div>
                <div className="t">Türk sporunda kapsanan spor ve lig sayısı</div>
              </div>
              <div className="stat">
                <div className="n">Günlük</div>
                <div className="t">Taze önizlemeler, özetler ve IDDAA ipuçları</div>
              </div>
              <div className="stat">
                <div className="n">%100</div>
                <div className="t">Dürüst yorumlar: abartısız değer ve risk analizi</div>
              </div>
            </div>
          </div>
        </section>

        {/* SPORT FILTER */}
        <div className="sportbar">
          <div className="wrap">
            <div className="row">
              {CHIPS.map((c, i) => (
                <button key={c} className={`chip${i === chip ? ' on' : ''}`} onClick={() => setChip(i)}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* FEATURED */}
        <section className="block">
          <div className="wrap">
            <div className="featured">
              <div className="feat-img">
                <span className="ph">
                  {featured ? stripHtml(featured.title).toUpperCase() : 'DÜDÜK ÇALMADAN ÖNCE OYUNU TANI'}
                </span>
                <span className="wm">
                  Venus<span className="r">BetBahis</span> · Sorumlu Oynayın
                </span>
              </div>
              <div className="feat-content">
                <div className="feat-head">
                  <span className="cat">
                    <span className="star">★</span>
                    <span className="cat-label">{featured ? catOf(featured) : 'Bahis Haberleri'}</span>
                  </span>
                  <span className="pill-featured">Öne Çıkan Yazı</span>
                </div>
                <h2 className="title">
                  <Link href={featured ? `/posts/${featured.slug}` : '#'}>
                    {featured ? stripHtml(featured.title) : '2026 Dünya Kupası IDDAA Bahis Rehberi'}
                  </Link>
                </h2>
                <div className="feat-credit-row">
                  <span className="credit">
                    <span className="name">{featured ? authorOf(featured) : 'Emre Demir'}</span>
                    <span className="role">Kıdemli Spor Yazarı</span>
                    <span className="date">Son güncelleme: {featured ? fmtDate(featured.date) : 'Haz 2026'}</span>
                  </span>
                </div>
                <p className="feat-excerpt">
                  {featured
                    ? stripHtml(featured.excerpt).slice(0, 220)
                    : 'Türk sporunda maç önizlemeleri, uzman tahminleri ve dürüst IDDAA bahis ipuçları. Taslaklarınızı yayınlayın, en son makaleleriniz burada öne çıksın.'}
                </p>
                <ul className="readlist">
                  {latest.length ? (
                    latest.map((p) => (
                      <li key={p.slug}>
                        <span className="rd">OKU:</span>
                        <Link href={`/posts/${p.slug}`}>{stripHtml(p.title)}</Link>
                      </li>
                    ))
                  ) : (
                    <>
                      <li>
                        <span className="rd">OKU:</span>
                        <Link href="#">Fransa - İsveç Önizlemesi: Oranlar, İpuçları ve Tahmin</Link>
                      </li>
                      <li>
                        <span className="rd">OKU:</span>
                        <Link href="#">Türkiye 3-2 ABD: Maç Raporu ve Değerlendirme</Link>
                      </li>
                      <li>
                        <span className="rd">OKU:</span>
                        <Link href="#">IDDAA Anlatıldı: Türkiye&apos;de Spor Bahisleri Nasıl Yapılır</Link>
                      </li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* LATEST ARTICLES */}
        <section className="block" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sec-head">
              <h2 className="h2">Son bahis yazıları</h2>
              <Link href="/posts/">Tüm yazılar →</Link>
            </div>
            <div className="art-grid">
              {(latest.length ? latest : [0, 1, 2]).map((p, i) =>
                p && p.slug ? (
                  <article className="art" key={p.slug}>
                    <span className="cat">
                      <span className="star">★</span>
                      <span className="cat-label">{catOf(p)}</span>
                    </span>
                    <h3>
                      <Link href={`/posts/${p.slug}`}>{stripHtml(p.title)}</Link>
                    </h3>
                    <span className="credit">
                      <span className="name">{authorOf(p)}</span>
                      <span className="role">Yazar</span>
                      <span className="meta">Güncelleme: {fmtDate(p.date)}</span>
                    </span>
                  </article>
                ) : (
                  <article className="art" key={i}>
                    <span className="cat">
                      <span className="star">★</span>
                      <span className="cat-label">Bahis Haberleri</span>
                    </span>
                    <h3>
                      <Link href="/posts/">Bu bölümü doldurmak için taslaklarınızı yayınlayın</Link>
                    </h3>
                    <span className="credit">
                      <span className="name">Emre Demir</span>
                      <span className="role">Yazar</span>
                      <span className="meta">Güncelleme: Haz 2026</span>
                    </span>
                  </article>
                )
              )}
            </div>
          </div>
        </section>

        {/* LIVE MATCH CARDS */}
        <section className="block" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sec-head">
              <h2 className="h2">Canlı ve yaklaşan</h2>
              <Link href="/categories/match-previews/">Tüm fikstür →</Link>
            </div>
            <div className="matchcards">
              <div className="mc">
                <div className="mc-top">
                  <span className="league">Dünya Kupası · Son 32 Turu</span>
                  <span className="status">30 Haz</span>
                </div>
                <div className="mc-teams">
                  <span className="tm">FRANSA</span>
                  <span className="score" style={{ fontSize: 14, color: 'var(--ink-300)' }}>
                    VS
                  </span>
                  <span className="tm">İSVEÇ</span>
                </div>
                <div style={{ marginTop: 14, paddingTop: 14, borderTop: '.5px solid rgba(255,255,255,.14)' }}>
                  <Link href="/categories/match-previews/" style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>
                    Maç önizlemelerimizi okuyun →
                  </Link>
                </div>
              </div>
              <div className="mc">
                <div className="mc-top">
                  <span className="league">Dünya Kupası · Grup Aşaması</span>
                  <span className="status" style={{ color: 'var(--ink-300)' }}>
                    Maç sonu
                  </span>
                </div>
                <div className="mc-teams">
                  <span className="tm">TÜRKİYE</span>
                  <span className="score tnum">3-2</span>
                  <span className="tm">ABD</span>
                </div>
                <div style={{ marginTop: 14, paddingTop: 14, borderTop: '.5px solid rgba(255,255,255,.14)' }}>
                  <Link href="/categories/match-recaps/" style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>
                    Maç özetlerimizi okuyun →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CARDS GRID */}
        <section className="block" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sec-head">
              <h2 className="h2">Blogdan</h2>
              <Link href="/posts/">Tüm yazılar →</Link>
            </div>
            <div className="cards">
              {(cards.length ? cards : [0, 1, 2, 3]).map((p, i) =>
                p && p.slug ? (
                  <Link className="card" href={`/posts/${p.slug}`} key={p.slug}>
                    <div className="card-img">
                      VS<span className="tag tag-sport">{catOf(p)}</span>
                    </div>
                    <div className="card-body">
                      <span className="cat" style={{ marginBottom: 8 }}>
                        <span className="star">★</span>
                        <span className="cat-label" style={{ fontSize: 11 }}>
                          {catOf(p)}
                        </span>
                      </span>
                      <h3>{stripHtml(p.title)}</h3>
                      <div className="meta">
                        <span>{catOf(p)}</span>
                        <span>{fmtDate(p.date)}</span>
                      </div>
                    </div>
                  </Link>
                ) : (
                  <Link className="card" href="/posts/" key={i}>
                    <div className="card-img">
                      VS<span className="tag tag-sport">Spor</span>
                    </div>
                    <div className="card-body">
                      <span className="cat" style={{ marginBottom: 8 }}>
                        <span className="star">★</span>
                        <span className="cat-label" style={{ fontSize: 11 }}>
                          Haberler
                        </span>
                      </span>
                      <h3>Blog ızgarasını doldurmak için taslakları yayınlayın</h3>
                      <div className="meta">
                        <span>VenusBetBahis</span>
                        <span>Haz 2026</span>
                      </div>
                    </div>
                  </Link>
                )
              )}
            </div>
          </div>
        </section>

        {/* BETTING TIPS */}
        <section className="block" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sec-head">
              <h2 className="h2">Bahis analizi ve ipuçları</h2>
              <Link href="/categories/betting-guides/">Tüm tahminler →</Link>
            </div>
            <div className="tips">
              {[
                [
                  'Fransa - İsveç',
                  'Dünya Kupası Son 32 Turu önizlememiz: form, kilit oyuncular ve değerin nerede olduğu.',
                  'Maç Önizlemesi',
                  '/categories/match-previews/',
                ],
                [
                  "IDDAA'da 2026 Dünya Kupası",
                  "IDDAA'da eleme turlarına nasıl bahis yapılır: temel marketler, kombine bahisler ve uzatma kuralları.",
                  'Bahis Rehberi',
                  '/categories/betting-guides/',
                ],
                [
                  'Galatasaray ve şampiyonluk yarışı',
                  'Osimhen ve yoğun bir yaz transfer döneminin Süper Lig 2026-27 şampiyonluk oranlarına etkisi.',
                  'Analiz',
                  '/categories/super-lig/',
                ],
              ].map(([teams, copy, label, href]) => (
                <div className="tip" key={teams}>
                  <div className="vs">
                    <span className="vbadge">VS</span>
                    <span className="teams">{teams}</span>
                  </div>
                  <p>{copy}</p>
                  <div className="odds-row">
                    <span className="m" style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>
                      {label}
                    </span>
                  </div>
                  <Link
                    href={href}
                    className="btn btn-primary"
                    style={{ width: '100%', textAlign: 'center' }}
                    aria-label={`Tam analizi oku: ${teams}`}
                  >
                    Tam analizi oku
                  </Link>
                  <p className="resp">
                    18+ · Lütfen sorumlu oynayın · IDDAA, Türkiye&apos;nin tek lisanslı operatörüdür
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* NEWSLETTER */}
        <section className="block" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="news">
              <div>
                <p className="label">Bülten</p>
                <h2 className="h2" style={{ color: '#fff' }}>
                  Hiçbir maçı kaçırmayın
                </h2>
                <p>Haftanın en iyi önizlemeleri, ipuçları ve özel içerikleri, her Cuma doğrudan e-postanızda.</p>
              </div>
              <form className="news-form" onSubmit={(e) => e.preventDefault()}>
                <input type="email" placeholder="ornek@eposta.com" aria-label="E-posta adresi" />
                <button className="btn btn-primary btn-lg" type="submit">
                  Abone Ol
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* WHO WE ARE */}
        <section className="block who">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="h2">Türk spor haberleri, tahminleri ve bahis ipuçları</h2>
            </div>
            <div className="who-text">
              <p>
                VenusBetBahis, Türk sporundaki her şey için adresiniz: Süper Lig, BSL basketbol, Sultanlar Ligi
                voleybol, at yarışı, Formula 1, MMA ve boks alanlarında maç önizlemeleri, uzman tahminleri ve dürüst
                bahis rehberliği.
              </p>
              <p>
                İster en son transfer haberlerini, ister maç öncesi keskin bir önizlemeyi, isterse değer ve riske dayalı
                bir IDDAA ipucunu isteyin, her zaman ilk siz haberdar olursunuz.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER: shared site footer */}
      <Footer />

      <button
        className={`scroll-top${showTop ? ' show' : ''}`}
        aria-label="Başa dön"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        ↑
      </button>

      <style jsx global>{`
        .vs-home {
          --font: var(--font-inter), 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
          --purple: #5b2a86;
          --purple-dark: #4a2170;
          --ink: #1e1233;
          --ink-2: #3a2358;
          --gold-tile: #f5b819;
          --cream: #f6f2ec;
          --white: #ffffff;
          --ink-900: #160c26;
          --ink-600: #5e5470;
          --ink-400: #9182a8;
          --line: #e5def0;
          --live: #22a06b;
          --odds: #f5b819;
          --loss: #dc3b34;
          --radius: 8px;
          --radius-card: 12px;
          --pill: 999px;
          --maxw: 1200px;
          font-family: var(--font);
          background: var(--cream);
          color: var(--ink-900);
          line-height: 1.6;
          -webkit-font-smoothing: antialiased;
        }
        .vs-home * {
          box-sizing: border-box;
        }
        .vs-home a {
          color: inherit;
          text-decoration: none;
        }
        .vs-home .tnum {
          font-feature-settings: 'tnum' 1;
        }
        .vs-home .wrap {
          max-width: var(--maxw);
          margin: 0 auto;
          padding: 0 24px;
        }
        .vs-home .display {
          font-weight: 900;
          letter-spacing: -0.02em;
          line-height: 1.04;
        }
        .vs-home .h1 {
          font-weight: 800;
          font-size: 34px;
          letter-spacing: -0.01em;
          line-height: 1.1;
        }
        .vs-home .h2 {
          font-weight: 800;
          font-size: 26px;
          letter-spacing: -0.01em;
        }
        .vs-home .label {
          font-weight: 500;
          font-size: 12px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .vs-home .btn {
          font-weight: 500;
          font-size: 14px;
          padding: 9px 18px;
          border-radius: var(--radius);
          border: 0;
          cursor: pointer;
          font-family: var(--font);
          transition: background 0.15s, transform 0.1s;
          display: inline-block;
          text-align: center;
        }
        .vs-home .btn:active {
          transform: scale(0.98);
        }
        .vs-home .btn-primary {
          background: var(--purple);
          color: #fff;
        }
        .vs-home .btn-primary:hover {
          background: var(--purple-dark);
        }
        .vs-home .crumbs-wrap {
          background: var(--cream);
          padding: 14px 0;
        }
        .vs-home .crumbs {
          background: var(--white);
          border: 0.5px solid var(--line);
          border-radius: var(--radius-card);
          padding: 14px 20px;
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          font-size: 15px;
        }
        .vs-home .crumbs a {
          color: var(--ink);
          font-weight: 700;
        }
        .vs-home .crumbs a:hover {
          color: var(--purple);
        }
        .vs-home .crumbs .sep {
          color: var(--ink-400);
          font-weight: 700;
        }
        .vs-home .crumbs .current {
          color: var(--ink-400);
          font-weight: 400;
        }
        .vs-home .hero {
          background: linear-gradient(160deg, var(--ink), var(--ink-2));
          color: #fff;
          padding: 56px 0 48px;
          position: relative;
          overflow: hidden;
        }
        .vs-home .hero::after {
          content: 'VS';
          position: absolute;
          right: -30px;
          top: 50%;
          transform: translateY(-50%);
          font-weight: 900;
          font-size: 320px;
          color: rgba(255, 255, 255, 0.035);
          letter-spacing: -20px;
          line-height: 1;
          pointer-events: none;
        }
        .vs-home .hero .wrap {
          position: relative;
          z-index: 2;
        }
        .vs-home .hero .label {
          color: var(--odds);
          margin-bottom: 14px;
        }
        .vs-home .hero h1 {
          font-size: 52px;
          max-width: 760px;
          margin-bottom: 16px;
        }
        .vs-home .hero h1 .em {
          color: var(--purple);
        }
        .vs-home .hero p.lead {
          font-size: 18px;
          color: var(--ink-300);
          max-width: 560px;
          margin-bottom: 28px;
        }
        .vs-home .hero-actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 40px;
        }
        .vs-home .btn-lg {
          padding: 13px 26px;
          font-size: 15px;
        }
        .vs-home .btn-outline {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.3);
          color: #fff;
        }
        .vs-home .btn-outline:hover {
          border-color: #fff;
        }
        .vs-home .stats {
          display: flex;
          gap: 40px;
          flex-wrap: wrap;
        }
        .vs-home .stat .n {
          font-weight: 900;
          font-size: 32px;
          letter-spacing: -0.01em;
        }
        .vs-home .stat .n .red {
          color: var(--purple);
        }
        .vs-home .stat .t {
          font-size: 13px;
          color: var(--ink-300);
          margin-top: 2px;
          max-width: 160px;
        }
        .vs-home .sportbar {
          background: var(--cream);
          padding: 20px 0;
          border-bottom: 0.5px solid var(--line);
        }
        .vs-home .sportbar .row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .vs-home .chip {
          font-weight: 500;
          font-size: 13px;
          padding: 7px 16px;
          border-radius: var(--pill);
          background: var(--white);
          border: 0.5px solid var(--line);
          color: var(--ink);
          cursor: pointer;
          transition: all 0.15s;
          font-family: var(--font);
        }
        .vs-home .chip:hover {
          border-color: var(--ink);
        }
        .vs-home .chip.on {
          background: var(--ink);
          color: #fff;
          border-color: var(--ink);
        }
        .vs-home section.block {
          padding: 44px 0;
        }
        .vs-home .sec-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          margin-bottom: 22px;
          border-bottom: 2px solid var(--purple);
          padding-bottom: 10px;
        }
        .vs-home .sec-head h2 {
          color: var(--ink);
        }
        .vs-home .sec-head a {
          color: var(--purple);
          font-weight: 500;
          font-size: 14px;
        }
        .vs-home .tag {
          font-weight: 500;
          font-size: 11px;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          padding: 4px 11px;
          border-radius: var(--pill);
          display: inline-block;
        }
        .vs-home .tag-sport {
          background: var(--cream);
          color: var(--ink);
        }
        .vs-home .cat {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .vs-home .cat .star {
          color: var(--purple);
          font-size: 18px;
          line-height: 1;
        }
        .vs-home .cat .cat-label {
          font-weight: 700;
          font-size: 13px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--ink-900);
        }
        .vs-home .pill-featured {
          background: rgba(91, 42, 134, 0.12);
          color: var(--purple);
          font-weight: 700;
          font-size: 12px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          padding: 5px 14px;
          border-radius: var(--pill);
        }
        .vs-home .credit {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background: var(--cream);
          border-radius: var(--pill);
          padding: 8px 16px;
          flex-wrap: wrap;
        }
        .vs-home .credit .name {
          font-weight: 700;
          font-size: 15px;
          color: var(--ink);
        }
        .vs-home .credit .role {
          background: var(--ink);
          color: #fff;
          font-weight: 500;
          font-size: 12px;
          padding: 4px 11px;
          border-radius: var(--pill);
        }
        .vs-home .credit .date {
          font-size: 14px;
          color: var(--ink-400);
        }
        .vs-home .readlist {
          list-style: none;
          margin-top: 8px;
        }
        .vs-home .readlist li {
          display: flex;
          gap: 8px;
          align-items: baseline;
          margin-bottom: 10px;
          font-size: 15px;
        }
        .vs-home .readlist li::before {
          content: '•';
          color: var(--ink-400);
          font-size: 18px;
          line-height: 1;
        }
        .vs-home .readlist .rd {
          font-weight: 700;
          color: var(--ink-600);
          flex-shrink: 0;
        }
        .vs-home .readlist a {
          font-weight: 700;
          color: var(--purple);
          text-decoration: underline;
          text-underline-offset: 2px;
        }
        .vs-home .readlist a:hover {
          color: var(--purple-dark);
        }
        .vs-home .featured {
          display: grid;
          grid-template-columns: 1fr 1.15fr;
          gap: 32px;
          background: var(--white);
          border: 0.5px solid var(--line);
          border-radius: 18px;
          padding: 22px;
          align-items: start;
        }
        .vs-home .feat-img {
          border-radius: var(--radius-card);
          overflow: hidden;
          height: 100%;
          min-height: 360px;
          background: linear-gradient(150deg, var(--ink), var(--ink-2));
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .vs-home .feat-img .ph {
          color: #fff;
          font-weight: 900;
          font-size: 34px;
          line-height: 1.05;
          letter-spacing: -0.01em;
          text-align: center;
          padding: 0 28px;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
        }
        .vs-home .feat-img .wm {
          position: absolute;
          bottom: 18px;
          left: 24px;
          font-weight: 900;
          font-size: 15px;
          letter-spacing: -0.5px;
          color: #fff;
          opacity: 0.85;
        }
        .vs-home .feat-img .wm .r {
          color: var(--purple);
        }
        .vs-home .feat-content {
          padding: 6px 4px;
        }
        .vs-home .feat-head {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }
        .vs-home .feat-content h2.title {
          font-size: 32px;
          font-weight: 800;
          color: var(--ink-900);
          line-height: 1.12;
          letter-spacing: -0.01em;
          margin-bottom: 18px;
        }
        .vs-home .feat-content h2.title a:hover {
          color: var(--purple);
        }
        .vs-home .feat-excerpt {
          font-size: 17px;
          color: var(--ink-600);
          line-height: 1.55;
          margin: 18px 0;
        }
        .vs-home .feat-credit-row {
          margin-bottom: 4px;
        }
        .vs-home .art-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0;
          border-top: 0.5px solid var(--line);
        }
        .vs-home .art {
          padding: 24px 24px 24px 0;
          border-right: 0.5px solid var(--line);
        }
        .vs-home .art:last-child {
          border-right: 0;
          padding-right: 0;
        }
        .vs-home .art:first-child {
          padding-left: 0;
        }
        .vs-home .art .cat {
          margin-bottom: 14px;
        }
        .vs-home .art h3 {
          font-size: 22px;
          font-weight: 800;
          color: var(--ink-900);
          line-height: 1.2;
          letter-spacing: -0.01em;
          margin-bottom: 16px;
        }
        .vs-home .art h3 a:hover {
          color: var(--purple);
        }
        .vs-home .art .credit {
          background: transparent;
          padding: 0;
          gap: 10px;
        }
        .vs-home .art .credit .meta {
          font-size: 13px;
          color: var(--ink-400);
          margin-left: 2px;
        }
        .vs-home .cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        .vs-home .card {
          background: var(--white);
          border: 0.5px solid var(--line);
          border-radius: var(--radius-card);
          overflow: hidden;
          transition: transform 0.15s, box-shadow 0.15s;
          display: block;
        }
        .vs-home .card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(30, 18, 51, 0.1);
        }
        .vs-home .card-img {
          height: 120px;
          background: var(--ink);
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255, 255, 255, 0.15);
          font-weight: 900;
          font-size: 42px;
        }
        .vs-home .card-img .tag {
          position: absolute;
          top: 10px;
          left: 10px;
          color: var(--ink);
        }
        .vs-home .card-body {
          padding: 14px;
        }
        .vs-home .card-body h3 {
          font-size: 15px;
          font-weight: 700;
          line-height: 1.3;
          color: var(--ink);
          margin-bottom: 10px;
          min-height: 58px;
        }
        .vs-home .card-body .meta {
          font-size: 11px;
          color: var(--ink-400);
          display: flex;
          justify-content: space-between;
        }
        .vs-home .tips {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .vs-home .tip {
          background: var(--white);
          border: 0.5px solid var(--line);
          border-radius: var(--radius-card);
          padding: 18px;
        }
        .vs-home .tip .vs {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;
        }
        .vs-home .tip .vs .teams {
          font-weight: 800;
          font-size: 17px;
          color: var(--ink);
        }
        .vs-home .tip .vs .vbadge {
          font-weight: 900;
          font-size: 12px;
          color: var(--purple);
        }
        .vs-home .tip p {
          font-size: 14px;
          color: var(--ink-600);
          margin-bottom: 12px;
        }
        .vs-home .tip .odds-row {
          display: flex;
          align-items: baseline;
          gap: 8px;
          margin-bottom: 12px;
        }
        .vs-home .tip .odds-row .o {
          font-weight: 500;
          font-size: 24px;
          color: var(--purple);
        }
        .vs-home .tip .odds-row .m {
          font-size: 12px;
          color: var(--ink-400);
        }
        .vs-home .tip .resp {
          font-size: 10px;
          color: var(--ink-400);
          text-align: center;
          margin-top: 10px;
        }
        .vs-home .matchcards {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        .vs-home .mc {
          background: var(--ink);
          border-radius: var(--radius-card);
          padding: 18px;
          color: #fff;
        }
        .vs-home .mc-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
        }
        .vs-home .mc-top .league {
          font-size: 11px;
          color: var(--ink-300);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .vs-home .mc-top .status {
          font-size: 11px;
          color: var(--purple);
          text-transform: uppercase;
          font-weight: 500;
        }
        .vs-home .mc-teams {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }
        .vs-home .mc-teams .tm {
          font-weight: 800;
          font-size: 18px;
          letter-spacing: -0.01em;
        }
        .vs-home .mc-teams .score {
          font-weight: 500;
          font-size: 24px;
        }
        .vs-home .mc-odds {
          display: flex;
          gap: 8px;
          margin-top: 14px;
          padding-top: 14px;
          border-top: 0.5px solid rgba(255, 255, 255, 0.14);
        }
        .vs-home .mc-odds .oc {
          flex: 1;
          background: rgba(255, 255, 255, 0.08);
          border-radius: 8px;
          padding: 8px;
          text-align: center;
        }
        .vs-home .mc-odds .oc.pick {
          background: var(--purple);
        }
        .vs-home .mc-odds .oc .l {
          font-size: 10px;
          color: var(--ink-300);
          font-weight: 500;
        }
        .vs-home .mc-odds .oc.pick .l {
          color: #fff;
        }
        .vs-home .mc-odds .oc .v {
          font-weight: 500;
          font-size: 14px;
          margin-top: 2px;
        }
        .vs-home .mc-odds .oc .v.amber {
          color: var(--odds);
        }
        .vs-home .news {
          background: var(--ink);
          color: #fff;
          border-radius: var(--radius-card);
          padding: 36px;
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 28px;
          align-items: center;
        }
        .vs-home .news .label {
          color: var(--odds);
          margin-bottom: 8px;
        }
        .vs-home .news h2 {
          font-size: 28px;
          margin-bottom: 6px;
        }
        .vs-home .news p {
          color: var(--ink-300);
          font-size: 15px;
          max-width: 420px;
        }
        .vs-home .news-form {
          display: flex;
          gap: 8px;
        }
        .vs-home .news-form input {
          height: 46px;
          border: 0;
          border-radius: var(--radius);
          padding: 0 16px;
          font-family: var(--font);
          font-size: 15px;
          min-width: 240px;
        }
        .vs-home .news-form input::placeholder {
          color: var(--ink-400);
        }
        .vs-home .who {
          background: var(--white);
          border-top: 0.5px solid var(--line);
        }
        .vs-home .who-text {
          max-width: 760px;
        }
        .vs-home .who-text p {
          font-size: 17px;
          color: var(--ink-600);
          line-height: 1.7;
          margin-bottom: 14px;
        }
        .vs-home .who-text p:last-child {
          margin-bottom: 0;
        }
        .vs-home .scroll-top {
          position: fixed;
          right: 24px;
          bottom: 24px;
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: var(--purple);
          color: #fff;
          border: 0;
          font-size: 22px;
          cursor: pointer;
          box-shadow: 0 6px 18px rgba(91, 42, 134, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          visibility: hidden;
          transition: all 0.25s;
          z-index: 80;
        }
        .vs-home .scroll-top.show {
          opacity: 1;
          visibility: visible;
        }
        .vs-home .scroll-top:hover {
          background: var(--purple-dark);
        }
        @media (max-width: 900px) {
          .vs-home .featured {
            grid-template-columns: 1fr;
          }
          .vs-home .feat-img {
            min-height: 240px;
          }
          .vs-home .art-grid {
            grid-template-columns: 1fr;
          }
          .vs-home .art {
            border-right: 0;
            border-bottom: 0.5px solid var(--line);
            padding: 24px 0;
          }
          .vs-home .cards {
            grid-template-columns: repeat(2, 1fr);
          }
          .vs-home .tips {
            grid-template-columns: 1fr;
          }
          .vs-home .matchcards {
            grid-template-columns: 1fr;
          }
          .vs-home .news {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 560px) {
          .vs-home .hero h1 {
            font-size: 36px;
          }
          .vs-home .display {
            font-size: 36px;
          }
          .vs-home .cards {
            grid-template-columns: 1fr;
          }
          .vs-home .card-body h3 {
            min-height: 0;
          }
        }
      `}</style>
    </div>
  );
}

export async function getStaticProps() {
  try {
    const { posts } = await getPaginatedPosts({ queryIncludes: 'archive' });
    return {
      props: { posts: posts || [] },
      revalidate: REVALIDATE_CONTENT,
    };
  } catch (e) {
    console.warn('[getStaticProps] WordPress unreachable, rendering empty:', e.message);
    return {
      props: { posts: [] },
      revalidate: REVALIDATE_CONTENT,
    };
  }
}
