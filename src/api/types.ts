// Shapes of the backend API (see backend/openapi.json). Dates arrive as ISO strings.

export interface User {
  id: string;
  username: string;
  createdAt: string;
}

export interface Todo {
  /** Per-user key, e.g. `ZEN00001`; the todo's id in URLs. */
  key: string;
  title: string;
  description: string | null;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Credentials {
  username: string;
  password: string;
}

export interface CreateTodoInput {
  title: string;
  description?: string | null;
}

export interface UpdateTodoInput {
  title?: string;
  description?: string | null;
  completed?: boolean;
}
