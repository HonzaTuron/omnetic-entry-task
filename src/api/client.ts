/** An HTTP error from the API, or `status: 0` when the server could not be reached. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    /** Messages from the response body; validation errors carry one per field. */
    readonly messages: string[] = []
  ) {
    super(messages[0] ?? `Request failed with status ${status}`);
    this.name = 'ApiError';
  }
}

export const isApiError = (error: unknown, status?: number): error is ApiError =>
  error instanceof ApiError && (status === undefined || error.status === status);

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

async function readMessages(response: Response): Promise<string[]> {
  try {
    const body = (await response.json()) as {message?: unknown};
    if (Array.isArray(body.message)) return body.message.map(String);
    if (typeof body.message === 'string') return [body.message];
  } catch {
    // not JSON: fall through
  }
  return [];
}

/**
 * Calls the backend under `/api`. The session lives in an HttpOnly cookie that
 * the browser sends automatically (same origin via the Vite proxy), so there is
 * no token to store or attach here.
 */
export async function api<T>(path: string, {method = 'GET', body, signal}: RequestOptions = {}) {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : {'Content-Type': 'application/json'},
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(0);
  }

  if (!response.ok) throw new ApiError(response.status, await readMessages(response));
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
