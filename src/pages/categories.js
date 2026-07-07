import Link from 'next/link';
import { Helmet } from 'react-helmet';

import useSite from 'hooks/use-site';
import { getAllCategories, categoryPathBySlug } from 'lib/categories';
import { WebpageJsonLd } from 'lib/json-ld';
import { REVALIDATE_EVERGREEN } from 'lib/isr';

import Layout from 'components/Layout';
import Header from 'components/Header';
import Section from 'components/Section';
import Container from 'components/Container';
import SectionTitle from 'components/SectionTitle';

import styles from 'styles/pages/Categories.module.scss';

export default function Categories({ categories }) {
  const { metadata = {} } = useSite();
  const { title: siteTitle } = metadata;
  const title = 'Kategoriler';
  const slug = 'categories';
  let metaDescription = `${siteTitle} sitesinde ${categories.length} kategori.`;

  return (
    <Layout>
      <Helmet>
        <title>Kategoriler</title>
        <meta name="description" content={metaDescription} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={metaDescription} />
      </Helmet>

      <WebpageJsonLd title={title} description={metaDescription} siteTitle={siteTitle} slug={slug} />

      <Header>
        <Container>
          <h1>Kategoriler</h1>
        </Container>
      </Header>

      <Section>
        <Container>
          <SectionTitle>Tüm Kategoriler</SectionTitle>
          <ul className={styles.categories}>
            {categories.map((category) => {
              return (
                <li key={category.slug}>
                  <Link href={categoryPathBySlug(category.slug)}>{category.name}</Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </Section>
    </Layout>
  );
}

export async function getStaticProps() {
  try {
    const { categories } = await getAllCategories();

    return {
      props: {
        categories,
      },
      revalidate: REVALIDATE_EVERGREEN,
    };
  } catch (e) {
    console.warn('[getStaticProps] WordPress unreachable, rendering empty:', e.message);
    return {
      props: {
        categories: [],
      },
      revalidate: REVALIDATE_EVERGREEN,
    };
  }
}
