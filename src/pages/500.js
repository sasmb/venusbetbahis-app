import Link from 'next/link';
import { Helmet } from 'react-helmet';

import Layout from 'components/Layout';
import Section from 'components/Section';
import Container from 'components/Container';

import styles from 'styles/pages/Error.module.scss';

export default function Custom500() {
  return (
    <Layout>
      <Helmet>
        <title>500 - Bir Hata Oluştu</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Section>
        <Container className={styles.center}>
          <h1>Bir Hata Oluştu</h1>
          <p className={styles.errorCode}>500</p>
          <p className={styles.errorMessage}>
            Bir şeyler ters gitti. Lütfen sayfayı yenilemeyi veya site verilerini temizlemeyi deneyin. Sorun devam
            ederse, bize ulaşarak bildirin.
          </p>
          <p>
            <Link href="/">Ana sayfaya dön</Link>
          </p>
        </Container>
      </Section>
    </Layout>
  );
}

// Next.js method to ensure a static page gets rendered
export async function getStaticProps() {
  return {
    props: {},
  };
}
