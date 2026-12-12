import {createContext, type ReactNode, useCallback, useContext, useMemo, useState} from 'react';
import {useTranslation} from 'react-i18next';
import styles from './Toast.module.css';

interface Toast {
  id: number;
  message: string;
}

interface ToastContextValue {
  showError: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);
const AUTO_DISMISS_MS = 6000;
let nextId = 0;

/**
 * Notifications for failures that have no form to show them in, e.g. a
 * "complete" from the list that the server refused (the change is rolled back).
 */
export function ToastProvider({children}: {children: ReactNode}) {
  const {t} = useTranslation();
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showError = useCallback(
    (message: string) => {
      const id = ++nextId;
      setToasts((current) => [...current.slice(-2), {id, message}]);
      setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
    },
    [dismiss]
  );

  const value = useMemo(() => ({showError}), [showError]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={styles.region} aria-live="assertive" aria-relevant="additions">
        {toasts.map((toast) => (
          <div key={toast.id} className={styles.toast}>
            <span>{toast.message}</span>
            <button
              type="button"
              className={styles.dismiss}
              onClick={() => dismiss(toast.id)}
              aria-label={t('toast.dismiss')}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}
