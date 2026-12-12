import type {ReactNode} from 'react';
import styles from './Alert.module.css';

interface AlertProps {
  tone?: 'error' | 'info';
  children: ReactNode;
  /** Optional inline action, e.g. "Try again". */
  action?: {label: string; onClick: () => void};
  className?: string;
}

export function Alert({tone = 'error', children, action, className}: AlertProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={[styles.alert, styles[tone], className].filter(Boolean).join(' ')}
    >
      <span>{children}</span>
      {action && (
        <button type="button" className={styles.action} onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
