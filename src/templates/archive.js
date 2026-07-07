import { Helmet } from 'react-helmet';

import { WebpageJsonLd, BreadcrumbListJsonLd } from 'lib/json-ld';
import { helmetSettingsFromMetadata } from 'lib/site';
import useSite from 'hooks/use-site';

import Layout from 'components/Layout';
import Header from 'components/Header';
import Section from 'components/Section';
import Container from 'components/Container';
import SectionTitle from 'components/SectionTitle';
import PostCard from 'components/PostCard';
import Pagination from 'components/Pagination/Pagination';
import Breadcrumbs from 'components/Breadcrumbs';

import styles from 'styles/templates/Archive.module.scss';

const DEFAULT_POST_OPTIONS = {};

export default function TemplateArchive({
  title = 'Arşiv',
  Title,
  posts,
  postOptions = DEFAULT_POST_OPTIONS,
  slug,
  metadata,
  pagination,
  headerExtra,
  beforePosts,
  breadcrumbs,
}) {
  const { metadata: siteMetadata = {} } = useSite();
  const hasBreadcrumbs = Array.isArray(breadcrumbs) && breadcrumbs.length > 0;

  if (process.env.WORDPRESS_PLUGIN_SEO !== true) {
    // Layout's Helmet titleTemplate already appends "- <site>", so feed it the
    // bare title to avoid a doubled "Title - VenusBetBahis - VenusBetBahis".
    // Social cards still want the full branded title.
    const fullTitle = `${title} - ${siteMetadata.title}`;
    metadata.title = title;
    metadata.og.title = fullTitle;
    metadata.twitter.title = fullTitle;
  }

  const helmetSettings = helmetSettingsFromMetadata(metadata);

  return (
    <Layout>
      <Helmet {...helmetSettings} />

      <WebpageJsonLd title={title} description={metadata.description} siteTitle={siteMetadata.title} slug={slug} />
      {hasBreadcrumbs && <BreadcrumbListJsonLd breadcrumbs={breadcrumbs} />}

      <Header>
        <Container>
          {hasBreadcrumbs && <Breadcrumbs breadcrumbs={breadcrumbs} />}
          <h1>{Title || title}</h1>
          {metadata.description && (
            <p
              className={styles.archiveDescription}
              dangerouslySetInnerHTML={{
                __html: metadata.description,
              }}
            />
          )}
          {headerExtra}
        </Container>
      </Header>

      {beforePosts && (
        <Section>
          <Container>{beforePosts}</Container>
        </Section>
      )}

      <Section>
        <Container>
          <SectionTitle>Yazılar</SectionTitle>
          {Array.isArray(posts) && (
            <>
              <ul className={styles.posts}>
                {posts.map((post) => {
                  return (
                    <li key={post.slug}>
                      <PostCard post={post} options={postOptions} />
                    </li>
                  );
                })}
              </ul>
              {pagination && (
                <Pagination
                  currentPage={pagination?.currentPage}
                  pagesCount={pagination?.pagesCount}
                  basePath={pagination?.basePath}
                />
              )}
            </>
          )}
        </Container>
      </Section>
    </Layout>
  );
}
