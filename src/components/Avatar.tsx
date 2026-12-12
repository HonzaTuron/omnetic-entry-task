import {getInitials} from '../utils/format';
import styles from './Avatar.module.css';

export function Avatar({name}: {name: string}) {
  return (
    <span className={styles.avatar} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}
