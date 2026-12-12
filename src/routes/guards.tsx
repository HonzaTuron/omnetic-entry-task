import type {ReactNode} from 'react';
import {useTranslation} from 'react-i18next';
import {Navigate, Outlet, useLocation} from 'react-router';
import {useCurrentUser} from '../api/auth';
import {Alert} from '../components/Alert';
import {LoadingState} from '../components/Spinner';
import {getErrorMessage} from '../utils/errors';

function SessionCheck({children}: {children: (loggedIn: boolean) => ReactNode}) {
  const {t} = useTranslation();
  const me = useCurrentUser();

  if (me.isPending) return <LoadingState />;
  if (me.isError) {
    return (
      <Alert action={{label: t('common.retry'), onClick: () => void me.refetch()}}>
        {getErrorMessage(me.error, t)}
      </Alert>
    );
  }
  return <>{children(me.data !== null)}</>;
}

/** Pages for logged-in users: anyone else goes to the login page, and back after. */
export function RequireAuth() {
  const location = useLocation();
  return (
    <SessionCheck>
      {(loggedIn) =>
        loggedIn ? <Outlet /> : <Navigate to="/login" replace state={{from: location}} />
      }
    </SessionCheck>
  );
}

/** Login and register: a logged-in user goes where they came from, or to the list. */
export function GuestOnly() {
  const location = useLocation();
  const from = (location.state as {from?: {pathname: string}} | null)?.from?.pathname ?? '/';
  return (
    <SessionCheck>
      {(loggedIn) => (loggedIn ? <Navigate to={from} replace /> : <Outlet />)}
    </SessionCheck>
  );
}
