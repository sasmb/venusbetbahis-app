import { Helmet } from 'react-helmet';

import useSite from 'hooks/use-site';

import Layout from 'components/Layout';
import Header from 'components/Header';
import Section from 'components/Section';
import Container from 'components/Container';
import Breadcrumbs from 'components/Breadcrumbs';

import styles from './StaticPage.module.scss';

const StaticPage = ({ title, description, children }) => {
  const { metadata = {} } = useSite();
  const { title: siteTitle } = metadata;
  const metaDescription = description || `${title} | ${siteTitle}`;

  return (
    <Layout>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={metaDescription} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={metaDescription} />
      </Helmet>

      <Header>
        <Container>
          <Breadcrumbs
            breadcrumbs={[
              { id: 'home', title: 'Ana Sayfa', uri: '/' },
              { id: 'page', title },
            ]}
          />
          <h1>{title}</h1>
        </Container>
      </Header>

      <Section>
        <Container>
          <div className={styles.content}>{children}</div>
        </Container>
      </Section>
    </Layout>
  );
};

export default StaticPage;
