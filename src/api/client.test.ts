import {api, ApiError} from './client';

const respondWith = (response: Partial<Response>) => {
  const fetchMock = jest.fn().mockResolvedValue(response);
  global.fetch = fetchMock;
  return fetchMock;
};

describe('api', () => {
  it('sends JSON under /api and returns the parsed answer', async () => {
    const fetchMock = respondWith({ok: true, status: 201, json: async () => ({key: 'ZEN00001'})});

    await expect(api('/todos', {method: 'POST', body: {title: 'Buy milk'}})).resolves.toEqual({
      key: 'ZEN00001',
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/todos',
      expect.objectContaining({
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: '{"title":"Buy milk"}',
      })
    );
  });

  it('does not parse a body for 204 No Content', async () => {
    const json = jest.fn();
    respondWith({ok: true, status: 204, json});
    await expect(api('/todos/ZEN00001', {method: 'DELETE'})).resolves.toBeUndefined();
    expect(json).not.toHaveBeenCalled();
  });

  it.each([
    ['a single message', {message: 'Not found'}, ['Not found']],
    [
      'one message per field',
      {message: ['title is empty', 'too long']},
      ['title is empty', 'too long'],
    ],
    ['no message', {}, []],
  ])('reads %s from an error answer', async (_case, body, messages) => {
    respondWith({ok: false, status: 400, json: async () => body});
    await expect(api('/todos')).rejects.toMatchObject({name: 'ApiError', status: 400, messages});
  });

  it('copes with an error answer that is not JSON', async () => {
    respondWith({
      ok: false,
      status: 502,
      json: async () => {
        throw new SyntaxError('Unexpected token <');
      },
    });
    await expect(api('/todos')).rejects.toEqual(new ApiError(502));
  });

  it('reports an unreachable server as status 0', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(api('/todos')).rejects.toMatchObject({name: 'ApiError', status: 0});
  });

  it('passes an aborted request through instead of calling it a network error', async () => {
    const controller = new AbortController();
    controller.abort();
    const aborted = new Error('aborted');
    global.fetch = jest.fn().mockRejectedValue(aborted);
    await expect(api('/todos', {signal: controller.signal})).rejects.toBe(aborted);
  });
});
