import styles from './CategoryMarker.module.scss';

const CategoryMarker = ({ label }) => {
  return (
    <span className={styles.cat}>
      <span className={styles.star} aria-hidden="true">
        ★
      </span>
      <span className={styles.label}>{label}</span>
    </span>
  );
};

export default CategoryMarker;
