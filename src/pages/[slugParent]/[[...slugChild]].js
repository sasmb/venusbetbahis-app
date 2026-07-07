import Link from 'next/link';
import { Helmet } from 'react-helmet';

import { getPageByUri, getAllPages, getBreadcrumbsByUri } from 'lib/pages';
import { WebpageJsonLd, BreadcrumbListJsonLd } from 'lib/json-ld';
import { REVALIDATE_EVERGREEN } from 'lib/isr';
import { helmetSettingsFromMetadata } from 'lib/site';
import useSite from 'hooks/use-site';
import usePageMetadata from 'hooks/use-page-metadata';

import Layout from 'components/Layout';
import Header from 'components/Header';
import Content from 'components/Content';
import Section from 'components/Section';
import Container from 'components/Container';
import FeaturedImage from 'components/FeaturedImage';
import Breadcrumbs from 'components/Breadcrumbs';

import styles from 'styles/pages/Page.module.scss';

export default function Page({ page, breadcrumbs }) {
  const { title, metaTitle, description, slug, content, featuredImage, children } = page;

  const { metadata: siteMetadata = {} } = useSite();

  const { metadata } = usePageMetadata({
    metadata: {
      ...page,
      title: metaTitle,
      description: description || page.og?.description || `${title} hakkında daha fazla bilgi`,
    },
  });

  if (process.env.WORDPRESS_PLUGIN_SEO !== true) {
    // Layout's Helmet titleTemplate already appends "- <site>", so feed it the
    // bare title to avoid a doubled "Title - VenusBetBahis - VenusBetBahis".
    // Social cards still want the full branded title.
    const fullTitle = `${title} - ${siteMetadata.title}`;
    metadata.title = title;
    metadata.og.title = fullTitle;
    metadata.twitter.title = fullTitle;
  }

  const hasChildren = Array.isArray(children) && children.length > 0;
  const hasBreadcrumbs = Array.isArray(breadcrumbs) && breadcrumbs.length > 0;

  const helmetSettings = helmetSettingsFromMetadata(metadata);

  return (
    <Layout>
      <Helmet {...helmetSettings} />

      <WebpageJsonLd
        title={metadata.title}
        description={metadata.description}
        siteTitle={siteMetadata.title}
        slug={slug}
      />
      {hasBreadcrumbs && (
        <BreadcrumbListJsonLd
          breadcrumbs={[
            { id: 'home', title: 'Ana Sayfa', uri: '/' },
            ...breadcrumbs,
            { id: 'current', title: page?.title },
          ]}
        />
      )}

      <Header>
        {hasBreadcrumbs && <Breadcrumbs breadcrumbs={breadcrumbs} />}
        {featuredImage && (
          <FeaturedImage
            {...featuredImage}
            src={featuredImage.sourceUrl}
            dangerouslySetInnerHTML={featuredImage.caption}
          />
        )}
        <h1 className={styles.title}>{title}</h1>
      </Header>

      <Content>
        <Section>
          <Container>
            <div
              className={styles.content}
              dangerouslySetInnerHTML={{
                __html: content,
              }}
            />
          </Container>
        </Section>

        {hasChildren && (
          <Section className={styles.sectionChildren}>
            <Container>
              <aside>
                <p className={styles.childrenHeader}>
                  <strong>{title}</strong>
                </p>
                <ul>
                  {children.map((child) => {
                    return (
                      <li key={child.id}>
                        <Link href={child.uri}>{child.title}</Link>
                      </li>
                    );
                  })}
                </ul>
              </aside>
            </Container>
          </Section>
        )}
      </Content>
    </Layout>
  );
}

export async function getStaticProps({ params = {} } = {}) {
  const { slugParent, slugChild } = params;

  // We can use the URI to look up our page and subsequently its ID, so
  // we can first contruct our URI from the page params

  let pageUri = `/${slugParent}/`;

  // We only want to apply deeper paths to the URI if we actually have
  // existing children

  if (Array.isArray(slugChild) && slugChild.length > 0) {
    pageUri = `${pageUri}${slugChild.join('/')}/`;
  }

  try {
    const { page } = await getPageByUri(pageUri);

    if (!page) {
      return {
        props: {},
        notFound: true,
      };
    }

    // In order to show the proper breadcrumbs, we need to find the entire
    // tree of pages. Rather than querying every segment, the query should
    // be cached for all pages, so we can grab that and use it to create
    // our trail

    const { pages } = await getAllPages({
      queryIncludes: 'index',
    });

    const breadcrumbs = getBreadcrumbsByUri(pageUri, pages);

    return {
      props: {
        page,
        breadcrumbs,
      },
      revalidate: REVALIDATE_EVERGREEN,
    };
  } catch (e) {
    console.warn('[getStaticProps] WordPress unreachable, rendering empty:', e.message);
    return {
      props: {
        page: { title: '', slug: slugParent || '', content: '', children: [] },
        breadcrumbs: [],
      },
      revalidate: REVALIDATE_EVERGREEN,
    };
  }
}

// Top-level slugs that have their own dedicated page files in src/pages. A WP
// page whose URI is exactly one of these (e.g. "/about-us/") emits a duplicate
// path and fails the build with a getStaticPaths conflict, so we exclude the
// exact single-segment match here. This is the same guard already applied to
// the `/` homepage below; the dedicated static page stays authoritative, and
// any deeper child page (e.g. "/about-us/team/") is still served by this
// catch-all because only the exact single-segment path is filtered.
const RESERVED_TOP_LEVEL_SLUGS = new Set([
  'about-us',
  'authors',
  'categories',
  'contact-us',
  'content-transparency',
  'editorial-policy',
  'how-we-review',
  'posts',
  'privacy-policy',
  'responsible-gambling',
  'search',
  'terms-and-conditions',
]);

export async function getStaticPaths() {
  try {
    const { pages } = await getAllPages({
      queryIncludes: 'index',
    });

    // Take all the pages and create path params. The slugParent will always be
    // the top level parent page, where the slugChild will be an array of the
    // remaining segments to make up the path or URI

    // We also filter out the `/` homepage as it will conflict with index.js if
    // as they have the same path, which will fail the build

    const paths = pages
      .filter(({ uri }) => typeof uri === 'string' && uri !== '/')
      .map(({ uri }) => {
        const segments = uri.split('/').filter((seg) => seg !== '');

        return {
          params: {
            slugParent: segments.shift(),
            slugChild: segments,
          },
        };
      })
      // Drop any WP page whose full path exactly matches a dedicated static route.
      .filter(({ params }) => !(params.slugChild.length === 0 && RESERVED_TOP_LEVEL_SLUGS.has(params.slugParent)));

    return {
      paths,
      fallback: 'blocking',
    };
  } catch (e) {
    console.warn('[getStaticPaths] WordPress unreachable, deferring paths:', e.message);
    return {
      paths: [],
      fallback: 'blocking',
    };
  }
}
