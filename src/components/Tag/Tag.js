import styles from './Tag.module.scss';

const Tag = ({ children, variant = 'sport' }) => {
  const variantClass = styles[variant] || styles.sport;
  return <span className={`${styles.tag} ${variantClass}`}>{children}</span>;
};

export default Tag;
