import { useEffect, useState } from 'react';

import styles from './ScrollToTop.module.scss';

const ScrollToTop = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    function onScroll() {
      setShow(window.scrollY > 500);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function handleClick() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      className={`${styles.scrollTop} ${show ? styles.show : ''}`}
      onClick={handleClick}
    >
      ↑
    </button>
  );
};

export default ScrollToTop;
