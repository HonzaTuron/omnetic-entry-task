import {Outlet} from 'react-router';
import {Logo} from '../components/Logo';
import styles from './AuthLayout.module.css';

export function AuthLayout() {
  return (
    <main className={styles.center}>
      <div className={styles.logo}>
        <Logo height={32} />
      </div>
      <Outlet />
    </main>
  );
}
