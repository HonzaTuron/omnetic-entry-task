import {Inject, Injectable, NotFoundException, UnauthorizedException} from '@nestjs/common';
import {and, asc, eq, sql} from 'drizzle-orm';
import type {PgUpdateSetSource} from 'drizzle-orm/pg-core';
import {APP_CONFIG, type AppConfig} from '../config.js';
import {DB, type Database} from '../db/database.module.js';
import {todos, users} from '../db/schema.js';
import type {CreateTodoDto, UpdateTodoDto} from './dto/create-todo.dto.js';
import {TodoDto} from './dto/todo.dto.js';
import {formatTodoKey} from './todo-key.js';

/**
 * Every query is scoped by the owner's id: another user's todo is simply not
 * found (404), so its existence is never revealed.
 */
@Injectable()
export class TodosService {
  constructor(
    @Inject(DB) private readonly db: Database,
    @Inject(APP_CONFIG) private readonly config: AppConfig
  ) {}

  async list(userId: string): Promise<TodoDto[]> {
    const rows = await this.db
      .select()
      .from(todos)
      .where(eq(todos.userId, userId))
      .orderBy(asc(todos.number));
    return rows.map(TodoDto.from);
  }

  async get(userId: string, key: string): Promise<TodoDto> {
    const [row] = await this.db
      .select()
      .from(todos)
      .where(and(eq(todos.userId, userId), eq(todos.key, key)))
      .limit(1);
    if (!row) throw new NotFoundException(`Todo ${key} not found`);
    return TodoDto.from(row);
  }

  /**
   * Key generation, in application code (no sequence, trigger or auto-increment):
   * 1. `UPDATE users SET todo_counter = todo_counter + 1 ... RETURNING` takes a
   *    row lock on the user, so concurrent creates for the same user queue up
   *    and each one reads a different number. Other users are not blocked.
   * 2. The key is formatted from that number and inserted in the same transaction.
   * If the insert fails, the counter bump rolls back with it, so no key is
   * skipped. Deleting a todo never lowers the counter, so keys are never reused.
   * The unique index on (user_id, key) is the last line of defence.
   */
  async create(userId: string, input: CreateTodoDto): Promise<TodoDto> {
    const row = await this.db.transaction(async (tx) => {
      const [counter] = await tx
        .update(users)
        .set({todoCounter: sql`${users.todoCounter} + 1`})
        .where(eq(users.id, userId))
        .returning({number: users.todoCounter});
      if (!counter) throw new UnauthorizedException('Not logged in'); // the account is gone

      const {prefix, digits} = this.config.todoKey;
      const [todo] = await tx
        .insert(todos)
        .values({
          userId,
          number: counter.number,
          key: formatTodoKey(prefix, digits, counter.number),
          title: input.title,
          description: input.description ?? null,
        })
        .returning();
      return todo;
    });
    return TodoDto.from(row);
  }

  async update(userId: string, key: string, input: UpdateTodoDto): Promise<TodoDto> {
    const changes: PgUpdateSetSource<typeof todos> = {updatedAt: new Date()};
    if (input.title !== undefined) changes.title = input.title;
    if (input.description !== undefined) changes.description = input.description;
    if (input.completed !== undefined) {
      changes.completed = input.completed;
      // Keep the original completion time when an already completed todo is "completed" again.
      changes.completedAt = input.completed ? sql`coalesce(${todos.completedAt}, now())` : null;
    }

    const [row] = await this.db
      .update(todos)
      .set(changes)
      .where(and(eq(todos.userId, userId), eq(todos.key, key)))
      .returning();
    if (!row) throw new NotFoundException(`Todo ${key} not found`);
    return TodoDto.from(row);
  }

  async remove(userId: string, key: string): Promise<void> {
    const deleted = await this.db
      .delete(todos)
      .where(and(eq(todos.userId, userId), eq(todos.key, key)))
      .returning({id: todos.id});
    if (deleted.length === 0) throw new NotFoundException(`Todo ${key} not found`);
  }
}
