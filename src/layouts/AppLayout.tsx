import {useTranslation} from 'react-i18next';
import {Link, Outlet, useNavigate} from 'react-router';
import {useCurrentUser, useLogout} from '../api/auth';
import {Avatar} from '../components/Avatar';
import {Logo} from '../components/Logo';
import {Menu} from '../components/Menu';
import {useToast} from '../components/Toast';
import {getErrorMessage} from '../utils/errors';
import styles from './AppLayout.module.css';

/** Top bar (logo, user menu) around the pages of a logged-in user. */
export function AppLayout() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const {data: user} = useCurrentUser();
  const logout = useLogout();
  const toast = useToast();
  const username = user?.username ?? '';

  return (
    <div className={styles.wrap}>
      <header className={styles.top}>
        <Link to="/">
          <Logo />
        </Link>
        <Menu
          items={[
            {
              label: t('auth.logout'),
              onSelect: () =>
                logout.mutate(undefined, {
                  onSuccess: () => navigate('/login', {replace: true}),
                  onError: (error) => toast.showError(getErrorMessage(error, t)),
                }),
            },
          ]}
          trigger={(props) => (
            <button
              type="button"
              className={styles.user}
              aria-label={t('auth.userMenu', {username})}
              {...props}
            >
              <Avatar name={username} />
              <span aria-hidden="true">{username}</span>
            </button>
          )}
        />
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
