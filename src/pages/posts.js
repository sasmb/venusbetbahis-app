import usePageMetadata from 'hooks/use-page-metadata';

import { getPaginatedPosts } from 'lib/posts';
import { REVALIDATE_CONTENT } from 'lib/isr';

import TemplateArchive from 'templates/archive';

export default function Posts({ posts, pagination }) {
  const title = 'Tüm Yazılar';
  const slug = 'posts';

  const { metadata } = usePageMetadata({
    metadata: {
      title,
      description: false,
    },
  });

  return <TemplateArchive title={title} posts={posts} slug={slug} pagination={pagination} metadata={metadata} />;
}

export async function getStaticProps() {
  try {
    const { posts, pagination } = await getPaginatedPosts({
      queryIncludes: 'archive',
    });
    return {
      props: {
        posts,
        pagination: {
          ...pagination,
          basePath: '/posts',
        },
      },
      revalidate: REVALIDATE_CONTENT,
    };
  } catch (e) {
    console.warn('[getStaticProps] WordPress unreachable, rendering empty:', e.message);
    return {
      props: {
        posts: [],
        pagination: {
          currentPage: 1,
          pagesCount: 0,
          basePath: '/posts',
        },
      },
      revalidate: REVALIDATE_CONTENT,
    };
  }
}
