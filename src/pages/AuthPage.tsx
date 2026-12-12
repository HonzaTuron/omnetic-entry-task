import {type FormEvent, useState} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {useLogin, useRegister} from '../api/auth';
import {Alert} from '../components/Alert';
import {Button} from '../components/Button';
import {Card} from '../components/Card';
import {PasswordField} from '../components/PasswordField';
import {TextField} from '../components/TextField';
import {getErrorMessage} from '../utils/errors';
import {type FieldErrors, hasErrors, validateCredentials} from '../utils/validation';
import styles from './AuthPage.module.css';

type Mode = 'login' | 'register';

/**
 * Login and registration share one form. On success the session query is
 * filled in and the GuestOnly route redirects to the list (or the page the
 * user originally asked for).
 */
function AuthPage({mode}: {mode: Mode}) {
  const {t} = useTranslation();
  const login = useLogin();
  const register = useRegister();
  const mutation = mode === 'login' ? login : register;

  const [values, setValues] = useState({username: '', password: ''});
  const [errors, setErrors] = useState<FieldErrors<'username' | 'password'>>({});
  const [submitted, setSubmitted] = useState(false);

  const update = (field: 'username' | 'password', value: string) => {
    const next = {...values, [field]: value};
    setValues(next);
    // After the first submit, re-validate as the user types so errors clear.
    if (submitted) setErrors(validateCredentials(next, mode));
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    const found = validateCredentials(values, mode);
    setErrors(found);
    if (hasErrors(found)) return;
    mutation.mutate({username: values.username.trim(), password: values.password});
  };

  const text = (key: string) => t(`auth.${mode}.${key}`);

  return (
    <>
      <Helmet title={text('pageTitle')} />
      <Card>
        <h1 className={styles.title}>{text('title')}</h1>
        <p className={styles.intro}>{text('intro')}</p>

        {mutation.isError && (
          <Alert className={styles.alert}>{getErrorMessage(mutation.error, t)}</Alert>
        )}

        <form onSubmit={onSubmit} noValidate>
          <TextField
            label={t('auth.username')}
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={values.username}
            onChange={(event) => update('username', event.target.value)}
            error={errors.username}
            hint={mode === 'register' ? t('auth.register.usernameHint') : undefined}
          />
          <PasswordField
            label={t('auth.password')}
            required
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={values.password}
            onChange={(event) => update('password', event.target.value)}
            error={errors.password}
            hint={mode === 'register' ? t('auth.register.passwordHint') : undefined}
          />
          <Button type="submit" block iconAfter="forward" loading={mutation.isPending}>
            {text('submit')}
          </Button>
        </form>

        <p className={styles.switch}>
          {text('switchPrompt')}{' '}
          <Link to={mode === 'login' ? '/register' : '/login'}>{text('switchLink')}</Link>
        </p>
      </Card>
    </>
  );
}

export const LoginPage = () => <AuthPage mode="login" />;
export const RegisterPage = () => <AuthPage mode="register" />;
