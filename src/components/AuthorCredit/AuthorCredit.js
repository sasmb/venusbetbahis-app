import styles from './AuthorCredit.module.scss';

const AuthorCredit = ({ name, role, updated }) => {
  return (
    <span className={styles.credit}>
      <span className={styles.name}>{name}</span>
      {role && <span className={styles.role}>{role}</span>}
      {updated && <span className={styles.date}>Son güncelleme: {updated}</span>}
    </span>
  );
};

export default AuthorCredit;
