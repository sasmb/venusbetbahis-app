import { Inter } from 'next/font/google';

import { SiteContext, useSiteContext } from 'hooks/use-site';
import { SearchProvider } from 'hooks/use-search';

import NextNProgress from 'nextjs-progressbar';
import { SpeedInsights } from '@vercel/speed-insights/next';

import 'styles/globals.scss';
import 'styles/wordpress.scss';
import variables from 'styles/_variables.module.scss';

// Self-hosted Inter (no render-blocking Google Fonts request, no CLS). Exposed as
// the --font-inter CSS variable that the design-system --font token points at.
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  fallback: ['system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
});

// Site metadata is static for this single site, so we provide it directly instead
// of fetching it (and recentPosts/categories/menus, which nothing reads anymore)
// on every request. This keeps every page Automatic-Static-Optimized.
const SITE_METADATA = {
  title: 'VenusSports',
  siteTitle: 'VenusSports',
  description:
    'VenusSports: Turkish sports news, match previews, expert predictions and honest IDDAA betting tips across the Süper Lig, basketball, volleyball, horse racing, Formula 1 and more.',
  language: 'en',
};

function App({ Component, pageProps = {} }) {
  const site = useSiteContext({
    metadata: SITE_METADATA,
  });

  return (
    <SiteContext.Provider value={site}>
      <SearchProvider>
        <style jsx global>{`
          :root {
            --font-inter: ${inter.style.fontFamily};
          }
        `}</style>
        <NextNProgress height={4} color={variables.progressbarColor} />
        <Component {...pageProps} />
        <SpeedInsights />
      </SearchProvider>
    </SiteContext.Provider>
  );
}

export default App;
