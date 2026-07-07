import Link from 'next/link';
import { Helmet } from 'react-helmet';

import { getPostBySlug, getRecentPosts, getRelatedPosts, postPathBySlug } from 'lib/posts';
import { categoryPathBySlug } from 'lib/categories';
import { REVALIDATE_CONTENT } from 'lib/isr';
import { formatDate } from 'lib/datetime';
import { ArticleJsonLd, BreadcrumbJsonLd } from 'lib/json-ld';
import { helmetSettingsFromMetadata } from 'lib/site';
import useSite from 'hooks/use-site';
import usePageMetadata from 'hooks/use-page-metadata';

import Layout from 'components/Layout';
import Header from 'components/Header';
import Breadcrumbs from 'components/Breadcrumbs';
import Section from 'components/Section';
import Container from 'components/Container';
import Content from 'components/Content';
import Metadata from 'components/Metadata';
import FeaturedImage from 'components/FeaturedImage';
import PreferredSourceButton from 'components/PreferredSourceButton';

import styles from 'styles/pages/Post.module.scss';

export default function Post({ post, socialImage, related }) {
  const {
    title,
    metaTitle,
    description,
    excerpt,
    content,
    date,
    author,
    categories,
    modified,
    featuredImage,
    isSticky = false,
  } = post;

  const { metadata: siteMetadata = {}, homepage } = useSite();

  if (!post.og) {
    post.og = {};
  }

  // Prefer the article's real WordPress featured image for og:image. The
  // generated /images/og/{slug}.png social cards are unavailable (the
  // socialImages plugin is disabled and public/images/og is empty), so the
  // old fallback emitted a 404 image on every share. featuredImage.sourceUrl
  // is already an absolute https URL, so it is not prefixed with homepage.
  if (featuredImage?.sourceUrl) {
    post.og.imageUrl = featuredImage.sourceUrl;
    post.og.imageSecureUrl = featuredImage.sourceUrl;
    if (featuredImage.mediaDetails?.width && featuredImage.mediaDetails?.height) {
      post.og.imageWidth = featuredImage.mediaDetails.width;
      post.og.imageHeight = featuredImage.mediaDetails.height;
    }
  } else {
    post.og.imageUrl = `${homepage}${socialImage}`;
    post.og.imageSecureUrl = post.og.imageUrl;
    post.og.imageWidth = 2000;
    post.og.imageHeight = 1000;
  }

  // WP excerpts arrive wrapped in HTML and may collapse to nothing once
  // stripped, so guard for a non-empty result before using it.
  const cleanedExcerpt = excerpt
    ?.replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const { metadata } = usePageMetadata({
    metadata: {
      ...post,
      title: metaTitle,
      description: description || cleanedExcerpt || post.og?.description || `${title} hakkında daha fazla bilgi`,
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

  const metadataOptions = {
    compactCategories: false,
  };

  const { posts: relatedPostsList, title: relatedPostsTitle } = related || {};

  const helmetSettings = helmetSettingsFromMetadata(metadata);

  // Bare host for the Google Preferred Sources deeplink (`q=` wants a domain,
  // not a full URL). Falls back to the component default if homepage is unset.
  const preferredDomain = (homepage || '').replace(/^https?:\/\//, '').replace(/\/$/, '') || undefined;

  return (
    <Layout>
      <Helmet {...helmetSettings} />

      <ArticleJsonLd post={post} siteTitle={siteMetadata.title} />
      <BreadcrumbJsonLd post={post} />

      <Header>
        <Breadcrumbs
          breadcrumbs={[
            { id: 'home', title: 'Ana Sayfa', uri: '/' },
            ...(categories?.[0]
              ? [{ id: 'category', title: categories[0].name, uri: categoryPathBySlug(categories[0].slug) }]
              : []),
            { id: 'post', title },
          ]}
        />
        {featuredImage && (
          <FeaturedImage
            {...featuredImage}
            src={featuredImage.sourceUrl}
            dangerouslySetInnerHTML={featuredImage.caption}
          />
        )}
        <h1
          className={styles.title}
          dangerouslySetInnerHTML={{
            __html: title,
          }}
        />
        <Metadata
          className={styles.postMetadata}
          date={date}
          author={author}
          categories={categories}
          options={metadataOptions}
          isSticky={isSticky}
        />
        <PreferredSourceButton domain={preferredDomain} />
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
      </Content>

      <Section className={styles.postFooter}>
        <Container>
          <p className={styles.postModified}>Son güncelleme: {formatDate(modified)}.</p>
          {Array.isArray(relatedPostsList) && relatedPostsList.length > 0 && (
            <div className={styles.relatedPosts}>
              {relatedPostsTitle.name ? (
                <span>
                  Daha fazla: <Link href={relatedPostsTitle.link}>{relatedPostsTitle.name}</Link>
                </span>
              ) : (
                <span>Diğer Yazılar</span>
              )}
              <ul>
                {relatedPostsList.map((post) => (
                  <li key={post.title}>
                    <Link href={postPathBySlug(post.slug)}>{post.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </Section>
    </Layout>
  );
}

export async function getStaticProps({ params = {} } = {}) {
  try {
    const { post } = await getPostBySlug(params?.slug);

    if (!post) {
      return {
        props: {},
        notFound: true,
      };
    }

    const { categories, databaseId: postId } = post;

    const props = {
      post,
      socialImage: `${process.env.OG_IMAGE_DIRECTORY}/${params?.slug}.png`,
    };

    const { category: relatedCategory, posts: relatedPosts } = (await getRelatedPosts(categories, postId)) || {};
    const hasRelated = relatedCategory && Array.isArray(relatedPosts) && relatedPosts.length;

    if (hasRelated) {
      props.related = {
        posts: relatedPosts,
        title: {
          name: relatedCategory.name || null,
          link: categoryPathBySlug(relatedCategory.slug),
        },
      };
    }

    return {
      props,
      revalidate: REVALIDATE_CONTENT,
    };
  } catch (e) {
    console.warn('[getStaticProps] WordPress unreachable, rendering empty:', e.message);
    const now = new Date().toISOString();
    return {
      props: {
        post: { title: '', slug: params?.slug || '', content: '', categories: [], date: now, modified: now },
        socialImage: `${process.env.OG_IMAGE_DIRECTORY}/${params?.slug}.png`,
      },
      revalidate: REVALIDATE_CONTENT,
    };
  }
}

export async function getStaticPaths() {
  // Only render the most recent posts to avoid spending unecessary time
  // querying every single post from WordPress

  // Tip: this can be customized to use data or analytitcs to determine the
  // most popular posts and render those instead

  try {
    const { posts } = await getRecentPosts({
      count: process.env.POSTS_PRERENDER_COUNT, // Update this value in next.config.js!
      queryIncludes: 'index',
    });

    const paths = posts
      .filter(({ slug }) => typeof slug === 'string')
      .map(({ slug }) => ({
        params: {
          slug,
        },
      }));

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
