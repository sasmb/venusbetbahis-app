import { useRouter } from 'next/router';
import { Helmet } from 'react-helmet';
import styles from './Layout.module.scss';

import useSite from 'hooks/use-site';
import { helmetSettingsFromMetadata, hreflangFromLanguage, withTrailingSlash } from 'lib/site';

import Nav from 'components/Nav';
import Main from 'components/Main';
import Footer from 'components/Footer';
import ScrollToTop from 'components/ScrollToTop';

const Layout = ({ children }) => {
  const router = useRouter();
  const { asPath } = router;

  const { homepage, metadata = {} } = useSite();

  if (!metadata.og) {
    metadata.og = {};
  }

  metadata.og.url = `${homepage}${asPath}`;

  // Sitewide canonical default. asPath drops query/hash and, for the homepage,
  // Next reports "/" here (index.js sets its own canonical anyway). Pages that
  // build a page-specific canonical render it in their OWN <Helmet> AFTER this
  // one; react-helmet dedupes rel=canonical last-wins, so those override this.
  // Static/trust pages that have no own Helmet fall back to this. Without it,
  // most pages shipped with NO canonical at all.
  // Always recompute from the current path — `metadata` is the shared site
  // context object, so a conditional set would leak a stale canonical from a
  // previously-rendered page. The page's own <Helmet> still wins the dedup.
  const canonicalUrl = withTrailingSlash(`${homepage}${asPath}`);
  metadata.canonical = canonicalUrl;

  // Single-locale hreflang self-reference (+ x-default). Emitted ONLY here
  // (Layout wraps every page) so the alternate links never double — unlike
  // rel=canonical, react-helmet does NOT dedupe alternate hreflang links.
  const hreflang = hreflangFromLanguage(metadata.language);
  const hreflangLinks = hreflang
    ? [
        { rel: 'alternate', hrefLang: hreflang, href: canonicalUrl },
        { rel: 'alternate', hrefLang: 'x-default', href: canonicalUrl },
      ]
    : [];

  const helmetSettings = {
    defaultTitle: metadata.title,
    titleTemplate: process.env.WORDPRESS_PLUGIN_SEO === true ? '%s' : `%s - ${metadata.title}`,
    ...helmetSettingsFromMetadata(metadata, {
      setTitle: false,
      link: [
        ...hreflangLinks,
        {
          rel: 'alternate',
          type: 'application/rss+xml',
          href: '/feed.xml',
        },

        // Favicon sizes and manifest generated via https://favicon.io/

        {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: '/apple-touch-icon.png',
        },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '16x16',
          href: '/favicon-16x16.png',
        },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '32x32',
          href: '/favicon-32x32.png',
        },
        {
          rel: 'manifest',
          href: '/site.webmanifest',
        },
      ],
    }),
  };

  return (
    <div className={styles.layoutContainer}>
      <Helmet {...helmetSettings} />

      <Nav />

      <Main>{children}</Main>

      <Footer />

      <ScrollToTop />
    </div>
  );
};

export default Layout;
