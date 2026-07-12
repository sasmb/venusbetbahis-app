import { Helmet } from 'react-helmet';

import { authorPathByName } from 'lib/users';
import { postPathBySlug } from 'lib/posts';
import { pagePathBySlug } from 'lib/pages';
import { categoryPathBySlug } from 'lib/categories';

import config from '../../package.json';

// A ≥112px raster logo is what Google wants for publisher/Organization markup,
// so we use the 512px brand icon rather than the tiny favicon.
const ORGANIZATION_LOGO = '/android-chrome-512x512.png';

// Fallback Article image when a post has no WordPress featured image. Google
// treats `image` as recommended, so we point at the brand icon rather than
// emitting `[undefined]`.
const DEFAULT_ARTICLE_IMAGE = ORGANIZATION_LOGO;

export function ArticleJsonLd({ post = {}, siteTitle = '' }) {
  const { homepage = '' } = config;
  const { title, slug, excerpt, date, author, categories, modified, featuredImage } = post;
  const path = postPathBySlug(slug);
  const datePublished = !!date && new Date(date);
  const dateModified = !!modified && new Date(modified);

  // `image` is a recommended field, so fall back to the brand icon when a post
  // has no WordPress featured image (otherwise we'd emit `[undefined]`).
  const image = featuredImage?.sourceUrl ? [featuredImage.sourceUrl] : [`${homepage}${DEFAULT_ARTICLE_IMAGE}`];

  // dateModified defaults to datePublished, but only when we actually have one —
  // calling .toISOString() on `false` would throw at build for a post missing
  // both dates.
  const publishedIso = datePublished ? datePublished.toISOString() : '';
  const modifiedIso = dateModified ? dateModified.toISOString() : publishedIso;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${homepage}${path}`,
    },
    headline: title,
    image,
    datePublished: publishedIso,
    dateModified: modifiedIso,
    description: excerpt,
    keywords: Array.isArray(categories) ? categories.map(({ name }) => name) : [],
    copyrightYear: datePublished ? datePublished.getFullYear() : '',
    author: {
      '@type': 'Person',
      name: author?.name,
      url: author?.name ? `${homepage}${authorPathByName(author.name)}` : undefined,
    },
    publisher: {
      '@type': 'Organization',
      name: siteTitle,
      logo: {
        '@type': 'ImageObject',
        url: `${homepage}${ORGANIZATION_LOGO}`,
        width: 512,
        height: 512,
      },
    },
  };

  return (
    <Helmet encodeSpecialCharacters={false}>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  );
}

export function BreadcrumbJsonLd({ post = {} }) {
  const { homepage = '' } = config;
  const { title, slug, categories } = post;

  const category = Array.isArray(categories) ? categories[0] : undefined;

  const crumbs = [{ name: 'Home', item: `${homepage}/` }];

  if (category?.slug && category?.name) {
    crumbs.push({ name: category.name, item: `${homepage}${categoryPathBySlug(category.slug)}/` });
  }

  if (title && slug) {
    crumbs.push({ name: title, item: `${homepage}${postPathBySlug(slug)}/` });
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.item,
    })),
  };

  return (
    <Helmet encodeSpecialCharacters={false}>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  );
}

// Generic BreadcrumbList for archive/author/category/page templates. Takes the
// same crumb shape the visible <Breadcrumbs> component uses ({ title, uri }),
// so a page defines its trail once and feeds both. Relative uris are made
// absolute; the final crumb (the current page) may omit uri, and Google allows
// the last ListItem to have no `item`.
export function BreadcrumbListJsonLd({ breadcrumbs = [] }) {
  const { homepage = '' } = config;

  const crumbs = (Array.isArray(breadcrumbs) ? breadcrumbs : []).filter((crumb) => crumb && crumb.title);

  if (crumbs.length === 0) return null;

  // trailingSlash:true is set, so canonical URLs end in "/". Emit breadcrumb
  // item URLs the same way, otherwise Google sees each crumb as a redirect.
  const withTrailingSlash = (path) => (path.endsWith('/') ? path : `${path}/`);
  const toAbsolute = (uri) => {
    if (!uri) return undefined;
    return /^https?:\/\//.test(uri) ? uri : `${homepage}${withTrailingSlash(uri)}`;
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => {
      const item = toAbsolute(crumb.uri);
      return {
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.title,
        ...(item ? { item } : {}),
      };
    }),
  };

  return (
    <Helmet encodeSpecialCharacters={false}>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  );
}

export function WebsiteJsonLd({ siteTitle = '' }) {
  const { homepage = '' } = config;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteTitle,
    url: `${homepage}/`,
    copyrightYear: new Date().getFullYear(),
    potentialAction: {
      '@type': 'SearchAction',
      target: `${homepage}/search/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <Helmet encodeSpecialCharacters={false}>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  );
}

export function WebpageJsonLd({ title = '', description = '', siteTitle = '', slug = '' }) {
  const { homepage = '' } = config;
  const path = pagePathBySlug(slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description: description,
    url: `${homepage}${path}`,
    publisher: {
      '@type': 'ProfilePage',
      name: siteTitle,
    },
  };

  return (
    <Helmet encodeSpecialCharacters={false}>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  );
}

export function AuthorJsonLd({ author = {} }) {
  const { homepage = '' } = config;
  const { name, avatar, description } = author;
  const path = authorPathByName(name);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: name,
    image: avatar?.url,
    url: `${homepage}${path}`,
    description: description,
  };

  return (
    <Helmet encodeSpecialCharacters={false}>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  );
}

export function LogoJsonLd({ siteTitle = 'VenusBetBahis' } = {}) {
  const { homepage = '' } = config;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteTitle,
    url: `${homepage}`,
    logo: {
      '@type': 'ImageObject',
      url: `${homepage}${ORGANIZATION_LOGO}`,
      width: 512,
      height: 512,
    },
  };

  return (
    <Helmet encodeSpecialCharacters={false}>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  );
}
