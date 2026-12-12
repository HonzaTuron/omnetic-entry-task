import {QueryClient} from '@tanstack/react-query';
import {render} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import App from '../App';
import {Providers} from '../Providers';
import '../i18n/i18n';

type Reply = {status: number; body?: unknown};
/** A JSON body answered with 200, or a function of the request body. */
type Handler = object | ((body: unknown) => Reply);

/**
 * Replaces `fetch` with canned API answers, keyed by "METHOD /path".
 * A handler is either a JSON body (status 200) or a function returning one.
 * Returns the jest mock so tests can assert on the requests.
 */
export function mockApi(routes: Record<string, Handler>) {
  const fetchMock = jest.fn(async (url: string, init?: RequestInit) => {
    const route = `${init?.method ?? 'GET'} ${url.replace(/^\/api/, '')}`;
    if (!(route in routes)) throw new Error(`Unexpected request: ${route}`);
    const handler = routes[route];
    const requestBody = init?.body ? JSON.parse(String(init.body)) : undefined;
    const {status, body}: Reply =
      typeof handler === 'function'
        ? (handler as (body: unknown) => Reply)(requestBody)
        : {status: 200, body: handler};
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    } as Response;
  });
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

export const failWith = (status: number, message?: string) => () => ({
  status,
  body: message ? {statusCode: status, message} : undefined,
});

/** Renders the whole app at a URL, with a fresh cache and no retries. */
export function renderApp(url = '/') {
  const queryClient = new QueryClient({
    defaultOptions: {queries: {retry: false}, mutations: {retry: false}},
  });
  return render(
    <Providers queryClient={queryClient}>
      <MemoryRouter initialEntries={[url]}>
        <App />
      </MemoryRouter>
    </Providers>
  );
}

export const user = {id: 'u1', username: 'anette', createdAt: '2026-01-01T00:00:00.000Z'};

export const makeTodo = (key: string, title: string, completed = false, description = null) => ({
  key,
  title,
  description,
  completed,
  completedAt: completed ? '2026-01-02T00:00:00.000Z' : null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});
