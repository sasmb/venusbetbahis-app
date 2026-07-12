import Link from 'next/link';

import config from '../../../package.json';
import { Helmet } from 'react-helmet';

import { withTrailingSlash } from 'lib/site';

import { GrPrevious as PreviousIcon, GrNext as NextIcon } from 'react-icons/gr';
import { HiOutlineDotsHorizontal as Dots } from 'react-icons/hi';
import styles from './Pagination.module.scss';

const MAX_NUM_PAGES = 9;

const { homepage = '' } = config;

const Pagination = ({ pagesCount, currentPage, basePath, addCanonical = true }) => {
  const path = `${basePath}/page/`;

  const hasPreviousPage = pagesCount > 1 && currentPage > 1;
  const hasNextPage = pagesCount > 1 && currentPage < pagesCount;

  let hasPrevDots = false;
  let hasNextDots = false;

  function getPages() {
    let pages = pagesCount;
    let start = 0;
    // If the number of pages exceeds the max
    if (pagesCount > MAX_NUM_PAGES) {
      // Set number of pages to the max
      pages = MAX_NUM_PAGES;
      const half = Math.ceil(MAX_NUM_PAGES / 2);
      const isHead = currentPage <= half;
      const isTail = currentPage > pagesCount - half;
      hasNextDots = !isTail;
      // If the current page is at the head, the start variable remains 0
      if (!isHead) {
        hasPrevDots = true;
        // If the current page is at the tail, the start variable is set to
        // the last chunk. Otherwise the start variable will place the current
        // page at the middle
        start = isTail ? pagesCount - MAX_NUM_PAGES : currentPage - half;
      }
    }
    return [...new Array(pages)].map((_, i) => i + 1 + start);
  }

  const pages = getPages();

  return (
    <>
      <Helmet>
        {/* trailingSlash:true — every emitted URL must end in "/" so canonical
            and prev/next match the served URL (no canonical -> 301 mismatch). */}
        {addCanonical && !hasPreviousPage && (
          <link rel="canonical" href={withTrailingSlash(`${homepage}${basePath}`)} />
        )}
        {hasPreviousPage && <link rel="prev" href={withTrailingSlash(`${homepage}${path}${currentPage - 1}`)} />}
        {hasNextPage && <link rel="next" href={withTrailingSlash(`${homepage}${path}${currentPage + 1}`)} />}
      </Helmet>

      <nav className={styles.nav} role="navigation" aria-label="Sayfalama gezinmesi">
        {hasPreviousPage && (
          <Link className={styles.prev} href={`${path}${currentPage - 1}`} aria-label="Önceki sayfa">
            <PreviousIcon /> Önceki
          </Link>
        )}

        <ul className={styles.pages}>
          {hasPrevDots && (
            <li className={styles.dots}>
              <Dots aria-label={`1-${pages[0] - 1} arası sayfalar gizli`} />
            </li>
          )}
          {pages.map((page) => {
            const active = page === currentPage;
            return active ? (
              <li key={page}>
                <span className={styles.active} aria-label={`Geçerli sayfa, Sayfa ${page}`} aria-current="true">
                  {page}
                </span>
              </li>
            ) : (
              <li key={page}>
                <Link href={`${path}${page}`} aria-label={`Sayfa ${page}`}>
                  <span>{page}</span>
                </Link>
              </li>
            );
          })}
          {hasNextDots && (
            <li className={styles.dots}>
              <Dots aria-label={`${pages[pages.length - 1] + 1}-${pagesCount} arası sayfalar gizli`} />
            </li>
          )}
        </ul>

        {hasNextPage && (
          <Link className={styles.next} href={`${path}${currentPage + 1}`} aria-label="Sonraki sayfa">
            Sonraki <NextIcon />
          </Link>
        )}
      </nav>
    </>
  );
};

export default Pagination;
