import {authKeys} from './auth';
import {ApiError} from './client';
import {createQueryClient} from './queryClient';

const user = {id: 'u1', username: 'anette'};

const failQuery = async (error: ApiError) => {
  const queryClient = createQueryClient();
  queryClient.setQueryData(authKeys.me, user);
  const queryFn = jest.fn().mockRejectedValue(error);
  await expect(queryClient.fetchQuery({queryKey: ['todos'], queryFn})).rejects.toBe(error);
  const me = queryClient.getQueryData(authKeys.me);
  queryClient.clear();
  return me;
};

describe('createQueryClient', () => {
  it('forgets the user when any request answers 401', async () => {
    await expect(failQuery(new ApiError(401))).resolves.toBeNull();
  });

  it('keeps the user on other errors', async () => {
    await expect(failQuery(new ApiError(404))).resolves.toEqual(user);
  });
});
