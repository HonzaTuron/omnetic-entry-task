import {sql} from 'drizzle-orm';
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    username: text('username').notNull(),
    passwordHash: text('password_hash').notNull(),
    /**
     * Number of the last todo key issued to this user. The application bumps it
     * (`UPDATE ... SET todo_counter = todo_counter + 1 RETURNING`) in the same
     * transaction that inserts the todo, so keys are sequential per user and,
     * because the counter never goes down, never reused after a delete.
     */
    todoCounter: integer('todo_counter').notNull().default(0),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (t) => [
    // Usernames are unique regardless of case; the original casing is kept for display.
    uniqueIndex('users_username_lower_idx').on(sql`lower(${t.username})`),
    check('users_todo_counter_non_negative', sql`${t.todoCounter} >= 0`),
  ]
);

export const sessions = pgTable(
  'sessions',
  {
    /** SHA-256 of the session token: the token itself only ever lives in the cookie. */
    tokenHash: text('token_hash').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, {onDelete: 'cascade'}),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
    expiresAt: timestamp('expires_at', {withTimezone: true}).notNull(),
  },
  (t) => [index('sessions_user_id_idx').on(t.userId)]
);

export const todos = pgTable(
  'todos',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, {onDelete: 'cascade'}),
    /** Per-user sequence number the key was built from; also the list order. */
    number: integer('number').notNull(),
    /** Human-readable key, e.g. `ZEN00001`. Unique per user. */
    key: text('key').notNull(),
    title: text('title').notNull(),
    description: text('description'),
    completed: boolean('completed').notNull().default(false),
    completedAt: timestamp('completed_at', {withTimezone: true}),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('todos_user_id_key_idx').on(t.userId, t.key),
    uniqueIndex('todos_user_id_number_idx').on(t.userId, t.number),
  ]
);

export type UserRow = typeof users.$inferSelect;
export type TodoRow = typeof todos.$inferSelect;
