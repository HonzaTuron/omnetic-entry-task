/**
 * Client-side form validation, mirroring the backend rules so the user gets
 * feedback before a request is sent. Errors are i18n keys.
 */
export type FieldErrors<Field extends string> = Partial<Record<Field, string>>;

export const LIMITS = {
  username: {min: 3, max: 32},
  password: {min: 8, max: 128},
  title: {max: 200},
  description: {max: 5000},
} as const;

const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;

export function validateCredentials(
  values: {username: string; password: string},
  mode: 'login' | 'register'
): FieldErrors<'username' | 'password'> {
  const errors: FieldErrors<'username' | 'password'> = {};
  const username = values.username.trim();

  if (!username) errors.username = 'validation.required';
  if (!values.password) errors.password = 'validation.required';
  if (mode === 'login') return errors; // older accounts may predate today's rules

  if (
    username &&
    (username.length < LIMITS.username.min || username.length > LIMITS.username.max)
  ) {
    errors.username = 'validation.usernameLength';
  } else if (username && !USERNAME_PATTERN.test(username)) {
    errors.username = 'validation.usernameCharacters';
  }
  if (values.password && values.password.length < LIMITS.password.min) {
    errors.password = 'validation.passwordTooShort';
  } else if (values.password.length > LIMITS.password.max) {
    errors.password = 'validation.passwordTooLong';
  }
  return errors;
}

export function validateTodo(values: {
  title: string;
  description: string;
}): FieldErrors<'title' | 'description'> {
  const errors: FieldErrors<'title' | 'description'> = {};
  const title = values.title.trim();

  if (!title) errors.title = 'validation.required';
  else if (title.length > LIMITS.title.max) errors.title = 'validation.titleTooLong';
  if (values.description.trim().length > LIMITS.description.max) {
    errors.description = 'validation.descriptionTooLong';
  }
  return errors;
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0;
