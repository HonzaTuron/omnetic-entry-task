import {type QueryClient, QueryClientProvider} from '@tanstack/react-query';
import type {ReactNode} from 'react';
import {HelmetProvider} from 'react-helmet-async';
import {ToastProvider} from './components/Toast';

/** Everything the app needs around it, except the router (tests bring a MemoryRouter). */
export function Providers({
  queryClient,
  children,
}: {
  queryClient: QueryClient;
  children: ReactNode;
}) {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>{children}</ToastProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
