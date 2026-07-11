import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { FaSearch } from 'react-icons/fa';

import useSearch, { SEARCH_STATE_LOADED } from 'hooks/use-search';
import { postPathBySlug } from 'lib/posts';

// Shared site header: the navy topbar with dropdown nav, search and an optional
// live-score ticker. Ported from the homepage design so every page (landing,
// articles, categories, …) shows the same permanent header. Styles travel with
// the component (scoped under .vs-header) so it renders identically everywhere.

const NAV = [
  {
    label: 'Spor',
    items: [
      ['Süper Lig', '/categories/super-lig/'],
      ['Basketbol (BSL)', '/categories/basketball-bsl/'],
      ['Voleybol', '/categories/volleyball-sultanlar-ligi/'],
      ['At Yarışı (TJK)', '/categories/horse-racing-tjk/'],
      ['Formula 1', '/categories/formula-1/'],
      ['MMA & Boks', '/categories/mma-boxing/'],
    ],
  },
  {
    label: 'Bahis',
    items: [
      ['Bahis Rehberleri', '/categories/betting-guides/'],
      ['IDDAA & Türkiye Bahis', '/categories/iddaa-turkey-betting/'],
    ],
  },
  {
    label: 'Maç Merkezi',
    items: [
      ['Maç Önizlemeleri', '/categories/match-previews/'],
      ['Maç Özetleri', '/categories/match-recaps/'],
    ],
  },
];

const SEARCH_VISIBLE = 'visible';
const SEARCH_HIDDEN = 'hidden';

const Nav = ({ showTicker = false }) => {
  const formRef = useRef();

  const [searchVisibility, setSearchVisibility] = useState(SEARCH_HIDDEN);
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const { query, results, search, clearSearch, state } = useSearch({
    maxResults: 5,
  });

  const searchIsLoaded = state === SEARCH_STATE_LOADED;

  // When the search opens, listen for clicks outside the box so we can close it,
  // wire up arrow-key roving over the results, and focus the input right away.

  useEffect(() => {
    if (searchVisibility === SEARCH_HIDDEN) {
      removeDocumentOnClick();
      return;
    }

    addDocumentOnClick();
    addResultsRoving();

    const searchInput = Array.from(formRef.current.elements).find((input) => input.type === 'search');
    searchInput.focus();

    return () => {
      removeResultsRoving();
      removeDocumentOnClick();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchVisibility]);

  function addDocumentOnClick() {
    document.body.addEventListener('click', handleOnDocumentClick, true);
  }

  function removeDocumentOnClick() {
    document.body.removeEventListener('click', handleOnDocumentClick, true);
  }

  function handleOnDocumentClick(e) {
    if (!e.composedPath().includes(formRef.current)) {
      setSearchVisibility(SEARCH_HIDDEN);
      clearSearch();
    }
  }

  function handleOnSearch({ currentTarget }) {
    search({
      query: currentTarget.value,
    });
  }

  function handleOnToggleSearch() {
    setSearchVisibility(SEARCH_VISIBLE);
  }

  function addResultsRoving() {
    document.body.addEventListener('keydown', handleResultsRoving);
  }

  function removeResultsRoving() {
    document.body.removeEventListener('keydown', handleResultsRoving);
  }

  function handleResultsRoving(e) {
    const focusElement = document.activeElement;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (focusElement.nodeName === 'INPUT' && focusElement.nextSibling.children[0].nodeName !== 'P') {
        focusElement.nextSibling.children[0].firstChild.firstChild.focus();
      } else if (focusElement.parentElement.nextSibling) {
        focusElement.parentElement.nextSibling.firstChild.focus();
      } else {
        focusElement.parentElement.parentElement.firstChild.firstChild.focus();
      }
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (focusElement.nodeName === 'A' && focusElement.parentElement.previousSibling) {
        focusElement.parentElement.previousSibling.firstChild.focus();
      } else {
        focusElement.parentElement.parentElement.lastChild.firstChild.focus();
      }
    }
  }

  // pressing esc while search is focused will close it
  const escFunction = useCallback((event) => {
    if (event.keyCode === 27) {
      clearSearch();
      setSearchVisibility(SEARCH_HIDDEN);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.addEventListener('keydown', escFunction, false);

    return () => {
      document.removeEventListener('keydown', escFunction, false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <header className="vs-header">
      <div className="topbar">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Link href="/" prefetch={false} className="logo" aria-label="VenusBetBahis ana sayfa">
          <img src="/brand/venusbetbahis-mark-tile.svg" alt="" width="34" height="34" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="wordmark" src="/brand/venusbetbahis-wordmark-white.svg" alt="VenusBetBahis" height="22" />
        </Link>
        <nav className="main">
          {NAV.map((n) => (
            <div className="navitem" key={n.label}>
              <a>
                {n.label} <span className="caret">▼</span>
              </a>
              <div className="dropdown">
                {n.items.map(([t, href]) => (
                  <Link href={href} key={t}>
                    {t}
                  </Link>
                ))}
              </div>
            </div>
          ))}
          <div className="navitem">
            <Link href="/categories/match-previews/">Tahminler</Link>
          </div>
        </nav>
        <div className="cta">
          <div className="vs-search">
            {searchVisibility === SEARCH_HIDDEN && (
              <button onClick={handleOnToggleSearch} disabled={!searchIsLoaded} aria-label="Aramayı Aç/Kapat">
                <FaSearch />
              </button>
            )}
            {searchVisibility === SEARCH_VISIBLE && (
              <form ref={formRef} action="/search" data-search-is-active={!!query}>
                <input
                  type="search"
                  name="q"
                  value={query || ''}
                  onChange={handleOnSearch}
                  autoComplete="off"
                  placeholder="Ara..."
                  required
                />
                <div className="vs-search-results">
                  {results.length > 0 && (
                    <ul>
                      {results.map(({ slug, title }, index) => {
                        return (
                          <li key={slug}>
                            <Link tabIndex={index} href={postPathBySlug(slug)}>
                              {title}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {results.length === 0 && (
                    <p>
                      <strong>{query}</strong> için sonuç bulunamadı.
                    </p>
                  )}
                </div>
              </form>
            )}
          </div>
          <div className="flag" title="Türkiye">
            <span style={{ fontSize: 16 }}>🇹🇷</span>
            <span className="caret">▼</span>
          </div>
        </div>
        <button
          className="menu-toggle"
          aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          aria-expanded={menuOpen}
          aria-controls="vs-mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {menuOpen && (
        <nav id="vs-mobile-menu" className="mobile-menu" aria-label="Mobil">
          {NAV.map((n) => (
            <div className="mm-section" key={n.label}>
              <p className="mm-label">{n.label}</p>
              {n.items.map(([t, href]) => (
                <Link href={href} key={t} onClick={closeMenu}>
                  {t}
                </Link>
              ))}
            </div>
          ))}
          <Link className="mm-predictions" href="/categories/match-previews/" onClick={closeMenu}>
            Tahminler
          </Link>
        </nav>
      )}

      {showTicker && (
        <div className="ticker" aria-label="Canlı skorlar">
          <div className="ticker-track">
            {[0, 1].map((dup) => (
              <span key={dup} style={{ display: 'inline-flex' }}>
                <span className="tk">
                  <span className="lg">Dünya Kupası · Bitti</span>
                  <span className="sc tnum">TÜR 3-2 ABD</span>
                </span>
                <span className="tk">
                  <span className="lg">Dünya Kupası · Son 32 · 30 Haz</span>
                  <span className="sc">FRA vs SWE</span>
                </span>
                <span className="tk">
                  <span className="lg">TJK · Gazi Koşusu</span>
                  <span className="sc">Bay Nalçakan</span>
                </span>
                <span className="tk">
                  <span className="lg">F1 · 5 Tem</span>
                  <span className="sc">İngiltere GP</span>
                </span>
                <span className="tk">
                  <span className="lg">UFC 329 · 11 Tem</span>
                  <span className="sc">McGregor v Holloway</span>
                </span>
                <span className="tk">
                  <span className="lg">Süper Lig</span>
                  <span className="sc">Yeni sezon · Ağu</span>
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      <style jsx global>{`
        .vs-header {
          --font: var(--font-inter), 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
          --purple: #5b2a86;
          --gold-tile: #f5b819;
          --ink: #1e1233;
          --white: #ffffff;
          --cream: #f6f2ec;
          --line: #e5def0;
          --ink-400: #9182a8;
          --ink-900: #160c26;
          --live: #22a06b;
          --radius: 8px;
          --radius-card: 12px;
          --pill: 999px;
          --maxw: 1200px;
          background: var(--ink);
          position: sticky;
          top: 0;
          z-index: 50;
          border-bottom: 3px solid var(--purple);
          font-family: var(--font);
        }
        .vs-header * {
          box-sizing: border-box;
        }
        .vs-header a {
          color: inherit;
          text-decoration: none;
        }
        .vs-header .tnum {
          font-feature-settings: 'tnum' 1;
        }
        .vs-header .topbar {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 24px;
          max-width: var(--maxw);
          margin: 0 auto;
        }
        .vs-header .logo {
          font-weight: 900;
          font-size: 22px;
          letter-spacing: -0.02em;
          display: flex;
          align-items: center;
          gap: 10px;
          margin-right: 8px;
        }
        .vs-header .logo img {
          display: block;
        }
        .vs-header .logo .wordmark {
          height: 22px;
          width: auto;
        }
        .vs-header nav.main {
          display: flex;
          gap: 6px;
          margin: 0 auto;
        }
        .vs-header .navitem {
          position: relative;
        }
        .vs-header .navitem > a {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #fff;
          font-weight: 700;
          font-size: 16px;
          padding: 10px 20px;
          border-radius: var(--pill);
          transition: background 0.15s, color 0.15s;
          cursor: pointer;
          white-space: nowrap;
        }
        .vs-header .navitem > a .caret {
          font-size: 9px;
          opacity: 0.7;
          transition: transform 0.2s;
        }
        .vs-header .navitem:hover > a,
        .vs-header .navitem > a.on {
          background: var(--purple);
          color: #fff;
        }
        .vs-header .navitem:hover > a .caret {
          transform: rotate(180deg);
        }
        .vs-header .dropdown {
          position: absolute;
          top: calc(100% + 10px);
          left: 0;
          background: var(--white);
          border-radius: var(--radius-card);
          box-shadow: 0 12px 32px rgba(30, 18, 51, 0.18);
          min-width: 230px;
          padding: 8px;
          opacity: 0;
          visibility: hidden;
          transform: translateY(-6px);
          transition: all 0.18s;
          z-index: 60;
        }
        .vs-header .navitem:hover .dropdown {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }
        .vs-header .dropdown::before {
          content: '';
          position: absolute;
          top: -10px;
          left: 0;
          right: 0;
          height: 10px;
        }
        .vs-header .dropdown a {
          display: block;
          padding: 11px 16px;
          border-radius: 8px;
          color: var(--ink);
          font-weight: 500;
          font-size: 15px;
          transition: background 0.12s;
        }
        .vs-header .dropdown a:hover {
          background: var(--cream);
        }
        .vs-header .cta {
          display: flex;
          gap: 8px;
          align-items: center;
          margin-left: 8px;
        }
        .vs-header .vs-search {
          position: relative;
          display: flex;
          align-items: center;
        }
        .vs-header .vs-search button {
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.1);
          border: 0.5px solid rgba(255, 255, 255, 0.18);
          border-radius: 8px;
          padding: 8px 10px;
          color: #fff;
          cursor: pointer;
          font-size: 14px;
          transition: background 0.15s;
        }
        .vs-header .vs-search button:hover:not(:disabled) {
          background: var(--purple);
        }
        .vs-header .vs-search button:disabled {
          opacity: 0.5;
          cursor: default;
        }
        .vs-header .vs-search form {
          position: relative;
        }
        .vs-header .vs-search input[type='search'] {
          height: 38px;
          width: 220px;
          border: 0.5px solid rgba(255, 255, 255, 0.25);
          background: rgba(255, 255, 255, 0.12);
          border-radius: 8px;
          padding: 0 14px;
          color: #fff;
          font-family: var(--font);
          font-size: 14px;
          outline: none;
        }
        .vs-header .vs-search input[type='search']::placeholder {
          color: rgba(255, 255, 255, 0.6);
        }
        .vs-header .vs-search-results {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          min-width: 280px;
          background: var(--white);
          border-radius: var(--radius-card);
          box-shadow: 0 12px 32px rgba(30, 18, 51, 0.18);
          padding: 8px;
          z-index: 60;
        }
        .vs-header .vs-search-results ul {
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .vs-header .vs-search-results li a {
          display: block;
          padding: 10px 14px;
          border-radius: 8px;
          color: var(--ink);
          font-weight: 500;
          font-size: 14px;
        }
        .vs-header .vs-search-results li a:hover {
          background: var(--cream);
        }
        .vs-header .vs-search-results p {
          padding: 10px 14px;
          color: var(--ink-400);
          font-size: 14px;
          margin: 0;
        }
        .vs-header .flag {
          display: flex;
          align-items: center;
          gap: 5px;
          background: rgba(255, 255, 255, 0.1);
          border: 0.5px solid rgba(255, 255, 255, 0.18);
          border-radius: 8px;
          padding: 6px 9px;
          cursor: pointer;
        }
        .vs-header .flag .caret {
          color: #fff;
          font-size: 9px;
          opacity: 0.7;
        }
        .vs-header .menu-toggle {
          display: none;
          background: transparent;
          border: 0;
          color: #fff;
          font-size: 24px;
          cursor: pointer;
          margin-left: auto;
          line-height: 1;
        }
        .vs-header .mobile-menu {
          display: none;
        }
        .vs-header .ticker {
          background: var(--ink);
          border-top: 0.5px solid rgba(255, 255, 255, 0.08);
          overflow: hidden;
          white-space: nowrap;
        }
        .vs-header .ticker-track {
          display: inline-flex;
          animation: vsscroll 32s linear infinite;
        }
        .vs-header .ticker:hover .ticker-track {
          animation-play-state: paused;
        }
        @keyframes vsscroll {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }
        .vs-header .tk {
          display: inline-flex;
          flex-direction: column;
          padding: 8px 18px;
          border-right: 0.5px solid rgba(255, 255, 255, 0.07);
        }
        .vs-header .tk .lg {
          font-size: 10px;
          letter-spacing: 0.04em;
          color: var(--ink-300);
          text-transform: uppercase;
        }
        .vs-header .tk .sc {
          font-size: 13px;
          font-weight: 500;
          color: #fff;
        }
        .vs-header .tk .live {
          color: var(--live);
        }
        @media (prefers-reduced-motion: reduce) {
          .vs-header .ticker-track {
            animation: none;
          }
        }
        @media (max-width: 900px) {
          .vs-header nav.main {
            display: none;
          }
          .vs-header .menu-toggle {
            display: block;
          }
          .vs-header .vs-search input[type='search'] {
            width: 150px;
          }
          .vs-header .mobile-menu {
            display: block;
            background: var(--ink);
            border-top: 0.5px solid rgba(255, 255, 255, 0.08);
            padding: 8px 20px 18px;
            max-height: calc(100vh - 64px);
            overflow-y: auto;
          }
          .vs-header .mm-section {
            padding: 6px 0;
            border-bottom: 0.5px solid rgba(255, 255, 255, 0.08);
          }
          .vs-header .mm-label {
            margin: 8px 4px 4px;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            color: var(--ink-300);
          }
          .vs-header .mobile-menu a {
            display: block;
            padding: 11px 8px;
            border-radius: 8px;
            color: #fff;
            font-weight: 600;
            font-size: 16px;
          }
          .vs-header .mobile-menu a:active,
          .vs-header .mobile-menu a:hover {
            background: var(--purple);
          }
          .vs-header .mm-predictions {
            margin-top: 10px;
            font-weight: 700;
          }
        }
      `}</style>
    </header>
  );
};

export default Nav;
