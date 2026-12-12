import type {Todo} from '../api/types';

/** Splits todos into the "To-do" and "Completed" sections, keeping their order. */
export function partitionTodos(todos: readonly Todo[]) {
  const open: Todo[] = [];
  const completed: Todo[] = [];
  for (const todo of todos) (todo.completed ? completed : open).push(todo);
  return {open, completed};
}
