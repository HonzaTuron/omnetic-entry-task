import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {api, isApiError} from './client';
import type {Credentials, User} from './types';

export const authKeys = {me: ['auth', 'me'] as const};

/** The logged-in user, or null when there is no session. */
export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: async ({signal}) => {
      try {
        return await api<User>('/auth/me', {signal});
      } catch (error) {
        if (isApiError(error, 401)) return null;
        throw error;
      }
    },
    staleTime: Infinity,
  });
}

function useSessionMutation(path: '/auth/login' | '/auth/register') {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: Credentials) => api<User>(path, {method: 'POST', body: credentials}),
    onSuccess: (user) => {
      // Never show a previous user's cached todos.
      queryClient.removeQueries({queryKey: ['todos']});
      queryClient.setQueryData(authKeys.me, user);
    },
  });
}

export const useLogin = () => useSessionMutation('/auth/login');
export const useRegister = () => useSessionMutation('/auth/register');

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>('/auth/logout', {method: 'POST'}),
    onSuccess: () => {
      queryClient.removeQueries({queryKey: ['todos']});
      queryClient.setQueryData(authKeys.me, null);
    },
  });
}
