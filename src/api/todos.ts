import {type QueryClient, useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {api} from './client';
import type {CreateTodoInput, Todo, UpdateTodoInput} from './types';

export const todoKeys = {
  all: ['todos'] as const,
  list: () => [...todoKeys.all, 'list'] as const,
  detail: (key: string) => [...todoKeys.all, 'detail', key] as const,
};

const todoPath = (key: string) => `/todos/${encodeURIComponent(key)}`;

export function useTodos() {
  return useQuery({
    queryKey: todoKeys.list(),
    queryFn: ({signal}) => api<Todo[]>('/todos', {signal}),
  });
}

export function useTodo(key: string) {
  const queryClient = useQueryClient();
  return useQuery<Todo>({
    queryKey: todoKeys.detail(key),
    queryFn: ({signal}) => api<Todo>(todoPath(key), {signal}),
    // Coming from the list, show the todo at once while the full one loads.
    placeholderData: () =>
      queryClient.getQueryData<Todo[]>(todoKeys.list())?.find((todo) => todo.key === key),
  });
}

/** Writes a todo into both the list and its detail entry of the cache. */
function writeTodo(queryClient: QueryClient, key: string, update: (todo: Todo) => Todo) {
  queryClient.setQueryData<Todo[]>(todoKeys.list(), (todos) =>
    todos?.map((todo) => (todo.key === key ? update(todo) : todo))
  );
  queryClient.setQueryData<Todo>(todoKeys.detail(key), (todo) => todo && update(todo));
}

async function snapshot(queryClient: QueryClient, key: string) {
  // Stop in-flight fetches so they cannot overwrite the optimistic data.
  await queryClient.cancelQueries({queryKey: todoKeys.all});
  return {
    list: queryClient.getQueryData<Todo[]>(todoKeys.list()),
    detail: queryClient.getQueryData<Todo>(todoKeys.detail(key)),
  };
}

function restore(queryClient: QueryClient, key: string, previous?: Snapshot) {
  if (!previous) return;
  queryClient.setQueryData(todoKeys.list(), previous.list);
  queryClient.setQueryData(todoKeys.detail(key), previous.detail);
}

type Snapshot = Awaited<ReturnType<typeof snapshot>>;

export function useCreateTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTodoInput) => api<Todo>('/todos', {method: 'POST', body: input}),
    onSuccess: (todo) => {
      queryClient.setQueryData<Todo[]>(todoKeys.list(), (todos) => todos && [...todos, todo]);
      queryClient.setQueryData(todoKeys.detail(todo.key), todo);
    },
    onSettled: () => queryClient.invalidateQueries({queryKey: todoKeys.list()}),
  });
}

/**
 * Updates are optimistic: the change shows at once and is rolled back if the
 * server refuses it, so completing a todo feels instant.
 */
export function useUpdateTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({key, changes}: {key: string; changes: UpdateTodoInput}) =>
      api<Todo>(todoPath(key), {method: 'PATCH', body: changes}),
    onMutate: async ({key, changes}) => {
      const previous = await snapshot(queryClient, key);
      writeTodo(queryClient, key, (todo) => ({...todo, ...changes}));
      return previous;
    },
    onError: (_error, {key}, previous) => restore(queryClient, key, previous),
    onSuccess: (saved, {key}) => writeTodo(queryClient, key, () => saved),
    onSettled: () => queryClient.invalidateQueries({queryKey: todoKeys.list()}),
  });
}

export function useDeleteTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (key: string) => api<void>(todoPath(key), {method: 'DELETE'}),
    onMutate: async (key) => {
      const previous = await snapshot(queryClient, key);
      queryClient.setQueryData<Todo[]>(todoKeys.list(), (todos) =>
        todos?.filter((todo) => todo.key !== key)
      );
      return previous;
    },
    onError: (_error, key, previous) => restore(queryClient, key, previous),
    onSuccess: (_data, key) => queryClient.removeQueries({queryKey: todoKeys.detail(key)}),
    onSettled: () => queryClient.invalidateQueries({queryKey: todoKeys.list()}),
  });
}
