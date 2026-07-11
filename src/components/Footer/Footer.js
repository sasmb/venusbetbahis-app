import Link from 'next/link';

// Shared site footer: ported from the homepage design so every page shows the
// same permanent footer. Styles travel with the component (scoped under
// .vs-footer) so it renders identically everywhere.

const Footer = () => {
  return (
    <footer className="vs-footer">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="foot-logo" src="/brand/venusbetbahis-wordmark-white.svg" alt="VenusBetBahis" height="26" />
            <h2>Hakkımızda</h2>
            <div className="foot-cols2">
              <ul>
                <li>
                  <Link href="/editorial-policy/">Yayın İlkeleri</Link>
                </li>
                <li>
                  <Link href="/about-us/">Hakkımızda</Link>
                </li>
                <li>
                  <Link href="/how-we-review/">Nasıl İnceliyoruz</Link>
                </li>
                <li>
                  <Link href="/responsible-gambling/">Sorumlu Oyun</Link>
                </li>
              </ul>
              <ul>
                <li>
                  <Link href="/terms-and-conditions/">Kullanım Şartları</Link>
                </li>
                <li>
                  <Link href="/privacy-policy/">Gizlilik Politikası</Link>
                </li>
                <li>
                  <Link href="/content-transparency/">İçerik Şeffaflığı</Link>
                </li>
                <li>
                  <Link href="/authors/">VenusBetBahis Yazarları</Link>
                </li>
              </ul>
            </div>
          </div>
          <div>
            <h2>Spor Kategorileri</h2>
            <div className="sports-grid">
              <Link href="/categories/super-lig/">Süper Lig</Link>
              <Link href="/categories/basketball-bsl/">Basketbol</Link>
              <Link href="/categories/volleyball-sultanlar-ligi/">Voleybol</Link>
              <Link href="/categories/formula-1/">Formula 1</Link>
              <Link href="/categories/horse-racing-tjk/">At Yarışı</Link>
              <Link href="/categories/mma-boxing/">MMA &amp; Boks</Link>
              <Link href="/categories/betting-guides/">Bahis Rehberleri</Link>
              <Link href="/categories/iddaa-turkey-betting/">IDDAA</Link>
              <Link href="/categories/match-previews/">Önizlemeler</Link>
              <Link href="/categories/match-recaps/">Özetler</Link>
            </div>
          </div>
          <div>
            <div className="contact-follow">
              <div>
                <h2>İletişim</h2>
                <ul className="foot-block">
                  <li>
                    <Link href="/contact-us/">İletişim</Link>
                  </li>
                  <li>
                    <a href="#">Facebook</a>
                  </li>
                  <li>
                    <a href="#">Twitter / X</a>
                  </li>
                </ul>
              </div>
              <div>
                <h2>Takip Et</h2>
                <div className="social-row">
                  <a href="#" aria-label="Facebook">
                    f
                  </a>
                  <a href="#" aria-label="X">
                    𝕏
                  </a>
                  <a href="#" aria-label="Instagram">
                    ◎
                  </a>
                </div>
              </div>
            </div>
            <div className="flag-select">
              <span style={{ fontSize: 16 }}>🇹🇷</span> Türkiye <span style={{ opacity: 0.6 }}>▼</span>
            </div>
          </div>
        </div>

        <div className="resp-legal">
          <div className="resp-bar">
            <span className="age">18+</span>
            <p>
              Bahis oynamak risk içerir. Lütfen sorumlu bir şekilde oynayın. VenusBetBahis bağımsız bir spor haberciliği
              ve bahis bilgilendirme sitesidir. IDDAA (Şans Girişim), Türkiye&apos;de devlet lisanslı tek bahis
              işletmecisidir. Sizde veya çevrenizde kumar bağımlılığı varsa, Türkiye Yeşilay Cemiyeti / YEDAM&apos;dan{' '}
              <b>ALO 115</b> hattı (yesilay.org.tr) üzerinden ücretsiz destek alabilirsiniz. Sadece 18 yaş ve üzeri.
            </p>
          </div>
          <div className="resp-badges">
            <span>Yeşilay</span>
            <span>YEDAM · ALO 115</span>
            <span>IDDAA</span>
            <span>Sorumlu Oyna</span>
          </div>
          <p className="copy">
            © VenusBetBahis 2026. Tüm hakları saklıdır.
            <br />
            VenusBetBahis bağımsız bir spor haberciliği ve bahis bilgilendirme sitesidir.
            <br />
            Oranlar yayınlandığı tarihte geçerlidir ve değişikliğe tabidir. Bu sitedeki hiçbir içerik finansal tavsiye
            niteliği taşımaz. Her zaman gücünüz dahilinde bahis oynayın.
          </p>
        </div>

        <div className="featured-on">
          <p className="lbl">Kapsadığımız Alanlar</p>
          <div className="press-row">
            <span>Süper&nbsp;Lig</span>
            <span>BSL</span>
            <span>Sultanlar&nbsp;Ligi</span>
            <span>TJK</span>
            <span>World&nbsp;Cup&nbsp;2026</span>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .vs-footer {
          --font: var(--font-inter), 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
          --purple: #5b2a86;
          --ink: #1e1233;
          --maxw: 1200px;
          background: var(--ink);
          color: var(--ink-300);
          padding: 52px 0 28px;
          font-size: 14px;
          font-family: var(--font);
        }
        .vs-footer * {
          box-sizing: border-box;
        }
        .vs-footer a {
          color: inherit;
          text-decoration: none;
        }
        .vs-footer .wrap {
          max-width: var(--maxw);
          margin: 0 auto;
          padding: 0 24px;
        }
        .vs-footer .foot-grid {
          display: grid;
          grid-template-columns: 1.7fr 1.4fr 1fr;
          gap: 40px;
          padding-bottom: 36px;
        }
        .vs-footer h2 {
          color: #fff;
          font-size: 17px;
          font-weight: 800;
          text-transform: uppercase;
          margin-bottom: 8px;
          padding-bottom: 10px;
          border-bottom: 2px solid var(--purple);
          display: inline-block;
        }
        .vs-footer ul {
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .vs-footer li {
          margin-bottom: 11px;
        }
        .vs-footer a {
          color: var(--ink-300);
          transition: color 0.15s;
        }
        .vs-footer a:hover {
          color: #fff;
        }
        .vs-footer .foot-cols2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px 32px;
          margin-top: 6px;
        }
        .vs-footer .sports-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr 1fr;
          gap: 8px 18px;
          margin-top: 6px;
        }
        .vs-footer .foot-block {
          margin-top: 6px;
        }
        .vs-footer .contact-follow {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }
        .vs-footer .social-row {
          display: flex;
          gap: 10px;
          margin-top: 6px;
        }
        .vs-footer .social-row a {
          width: 38px;
          height: 38px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-weight: 700;
          font-size: 14px;
          transition: background 0.15s;
        }
        .vs-footer .social-row a:hover {
          background: var(--purple);
        }
        .vs-footer img.foot-logo {
          height: 26px;
          width: auto;
          margin-bottom: 14px;
          display: block;
        }
        .vs-footer .flag-select {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.08);
          border: 0.5px solid rgba(255, 255, 255, 0.16);
          border-radius: 8px;
          padding: 8px 12px;
          margin-top: 16px;
          cursor: pointer;
          color: #fff;
          font-size: 13px;
        }
        .vs-footer .resp-legal {
          padding: 28px 0;
          border-top: 0.5px solid rgba(255, 255, 255, 0.12);
          margin-top: 8px;
        }
        .vs-footer .resp-bar {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 18px;
        }
        .vs-footer .resp-bar .age {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 2px solid #fff;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 900;
          font-size: 13px;
          flex-shrink: 0;
        }
        .vs-footer .resp-bar p {
          font-size: 14px;
          color: var(--ink-300);
          line-height: 1.6;
          margin: 0;
        }
        .vs-footer .resp-bar p b {
          color: #fff;
        }
        .vs-footer .resp-badges {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }
        .vs-footer .resp-badges span {
          font-size: 12px;
          color: var(--ink-300);
          border: 0.5px solid rgba(255, 255, 255, 0.22);
          padding: 6px 12px;
          border-radius: 6px;
        }
        .vs-footer .copy {
          font-size: 13px;
          color: var(--ink-300);
          line-height: 1.7;
          margin: 0;
        }
        .vs-footer .copy b {
          color: var(--ink-300);
        }
        .vs-footer .featured-on {
          padding: 28px 0 0;
          border-top: 0.5px solid rgba(255, 255, 255, 0.12);
          margin-top: 24px;
        }
        .vs-footer .featured-on .lbl {
          font-size: 13px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--ink-300);
          margin-bottom: 16px;
        }
        .vs-footer .press-row {
          display: flex;
          align-items: center;
          gap: 36px;
          flex-wrap: wrap;
          opacity: 0.7;
        }
        .vs-footer .press-row span {
          font-weight: 800;
          font-size: 18px;
          color: var(--ink-300);
          font-style: italic;
          letter-spacing: -0.01em;
        }
        @media (max-width: 900px) {
          .vs-footer .foot-grid {
            grid-template-columns: 1fr;
          }
          .vs-footer .sports-grid {
            grid-template-columns: 1fr 1fr 1fr;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
