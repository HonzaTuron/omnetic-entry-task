import {useTranslation} from 'react-i18next';
import styles from './Spinner.module.css';

export function Spinner() {
  return <span className={styles.spinner} aria-hidden="true" />;
}

/** Loading state for a whole page or section. */
export function LoadingState({label}: {label?: string}) {
  const {t} = useTranslation();
  return (
    <div className={styles.page} role="status">
      <Spinner />
      {label ?? t('common.loading')}
    </div>
  );
}
