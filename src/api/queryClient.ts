import {MutationCache, QueryCache, QueryClient} from '@tanstack/react-query';
import {isApiError} from './client';
import {authKeys} from './auth';

/**
 * A 401 from any request means the session is gone (expired or logged out in
 * another tab): forget the current user, and the route guard sends the user to
 * the login page.
 */
export function createQueryClient() {
  const onError = (error: unknown) => {
    if (isApiError(error, 401)) queryClient.setQueryData(authKeys.me, null);
  };

  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({onError}),
    mutationCache: new MutationCache({onError}),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Retry network hiccups and server errors, not 4xx answers.
        retry: (failureCount, error) =>
          failureCount < 2 && (!isApiError(error) || error.status === 0 || error.status >= 500),
      },
    },
  });
  return queryClient;
}
