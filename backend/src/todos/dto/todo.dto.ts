import type {TodoRow} from '../../db/schema.js';

export class TodoDto {
  /**
   * Per-user key, used as the todo's identifier in URLs.
   * @example "ZEN00001"
   */
  key: string;

  /** @example "Buy groceries" */
  title: string;

  /** @example "Milk, eggs and bread" */
  description: string | null;

  completed: boolean;

  /** When the todo was last marked as completed; null while it is open. */
  completedAt: Date | null;

  createdAt: Date;

  updatedAt: Date;

  static from(todo: TodoRow): TodoDto {
    return {
      key: todo.key,
      title: todo.title,
      description: todo.description,
      completed: todo.completed,
      completedAt: todo.completedAt,
      createdAt: todo.createdAt,
      updatedAt: todo.updatedAt,
    };
  }
}
