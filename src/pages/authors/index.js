import Link from 'next/link';
import { Helmet } from 'react-helmet';

import useSite from 'hooks/use-site';
import { getAllAuthors, authorPathByName } from 'lib/users';
import { WebpageJsonLd } from 'lib/json-ld';
import { REVALIDATE_EVERGREEN } from 'lib/isr';

import Layout from 'components/Layout';
import Header from 'components/Header';
import Section from 'components/Section';
import Container from 'components/Container';
import SectionTitle from 'components/SectionTitle';

export default function Authors({ authors }) {
  const { metadata = {} } = useSite();
  const { title: siteTitle } = metadata;
  const title = 'Authors';
  const slug = 'authors';
  const metaDescription = `Meet the writers behind ${siteTitle}: Turkish sports and betting coverage you can trust.`;

  return (
    <Layout>
      <Helmet>
        <title>Authors</title>
        <meta name="description" content={metaDescription} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={metaDescription} />
      </Helmet>

      <WebpageJsonLd title={title} description={metaDescription} siteTitle={siteTitle} slug={slug} />

      <Header>
        <Container>
          <h1>Authors</h1>
        </Container>
      </Header>

      <Section>
        <Container>
          <SectionTitle>VenusBetBahis Authors</SectionTitle>
          {authors.length === 0 && <p>Author profiles are coming soon.</p>}
          <ul>
            {authors.map((author) => {
              return (
                <li key={author.slug || author.id}>
                  <Link href={authorPathByName(author.name)}>{author.name}</Link>
                  {author.description ? <p>{author.description}</p> : null}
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
  let authors = [];

  // getAllUsers can throw if a user lacks expected fields (e.g. roles.nodes).
  // Keep the page resilient so it renders (and the build passes) regardless.
  try {
    const result = await getAllAuthors();
    authors = (result?.authors || []).filter((author) => author && author.slug);
  } catch (e) {
    authors = [];
  }

  return {
    props: {
      authors,
    },
    revalidate: REVALIDATE_EVERGREEN,
  };
}
