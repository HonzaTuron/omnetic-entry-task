import emptyImage from '../assets/empty-state.svg';
import styles from './EmptyState.module.css';

export function EmptyState({title, text}: {title: string; text: string}) {
  return (
    <div className={styles.empty}>
      <img className={styles.image} src={emptyImage} alt="" />
      <strong className={styles.title}>{title}</strong>
      <span className={styles.text}>{text}</span>
    </div>
  );
}
