import { FaStar } from 'react-icons/fa';

import styles from './PreferredSourceButton.module.scss';

const DEFAULT_DOMAIN = 'www.venusbetbahis.com';
const LABEL = "VenusBetBahis'ı Google'da tercih edilen kaynak seç";
const SUBTEXT = 'Öne çıkan haberlerde bizi daha kolay bulun.';

/**
 * Prompts a signed-in reader to add VenusBetBahis as a Google "Preferred Source"
 * (boosts us in Top Stories + earns the "preferred" badge in AI surfaces). The
 * reader opts in themselves; this just links to Google's deeplink. Rendered on
 * article pages under the byline.
 *
 * @param {string} [domain] - bare host used in the deeplink `q=` param.
 */
const PreferredSourceButton = ({ domain = DEFAULT_DOMAIN }) => {
  const href = `https://www.google.com/preferences/source?q=${encodeURIComponent(domain)}`;

  return (
    <aside className={styles.wrapper}>
      <a
        className={styles.button}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${LABEL}. ${SUBTEXT}`}
      >
        <FaStar className={styles.icon} aria-hidden="true" />
        <span className={styles.label}>{LABEL}</span>
      </a>
      <p className={styles.subtext}>{SUBTEXT}</p>
    </aside>
  );
};

export default PreferredSourceButton;
