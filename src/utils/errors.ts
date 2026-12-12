import type {TFunction} from 'i18next';
import {isApiError} from '../api/client';

/**
 * A message to show the user for a failed request. Client errors (4xx) show
 * the server's own message, e.g. "Username is already taken"; network and
 * server failures get a generic, translated one.
 */
export function getErrorMessage(error: unknown, t: TFunction): string {
  if (!isApiError(error)) return t('errors.unknown');
  if (error.status === 0) return t('errors.network');
  if (error.status >= 500) return t('errors.server');
  if (error.messages.length > 0) return error.messages.join('. ');
  if (error.status === 401) return t('errors.unauthorized');
  if (error.status === 404) return t('errors.notFound');
  return t('errors.unknown');
}
