> Quick Overview
> **The repository**
> A React scaffold built on Vite with TypeScript. There is no backend
> prepared — that's up to you.
>
> **The app**<br>
> This is what you will build: open `prototype/index.html` in your browser — a
> clickable preview with mocked data, handed over the same way our product team
> hands work to us.
>
> **Use of AI**
> We advise you to use AI tools (Claude, Copilot, Cursor, …) — we do, daily.
> But submit only code you own: in the interview you will extend this exact
> project live.

![Zentask](./src/assets/readme/banner.png)

## Backend

Build your own REST API. From scratch.

- **PHP is strongly advised** — it is our stack (Symfony welcome). If you
  really don't work with PHP, use your preferred technology.
- **Auth is cookie-based**: register, login, logout. No tokens in
  `localStorage`, CSRF protection is a bonus.
- **Todos belong to users**: full CRUD + complete/incomplete, and a user can
  only ever see or touch their own todos.
- **Each todo gets a Jira-like key** (e.g. `ZEN00001`): prefix and digit count
  are set in backend config. Keys are per user, sequential, unique and never
  reused. Generate them in application code: no DB auto-increment, sequences,
  triggers or stored procedures.
- **OpenAPI schema is a required deliverable**: document your API
  and tell us in the README where to find it.
- **Persistence is your choice** — pick something you can defend.
- **`docker compose up` must start your backend (and database)**. If we can't
  run it in 5 minutes, we can't review it.

## Frontend

Build it against your own API, matching the prototype in `prototype/index.html`.

1. Login and register pages
2. A todo list with all todos of the logged-in user
3. Each todo has a quick actions button revealing delete and complete
4. Clicking a todo opens the todo detail page
5. The detail shows the todo in full length, with edit, delete, and
   mark-as-completed actions

#### Technical requirements

- **Stateful fetching**: loading, error, and success states are handled.
- **Error handling**: failed requests surface to the user.
- **Component system**: basic building blocks (Button, Checkbox, Card…).
- **A tested utility function**: at least one utility covered with Jest.

#### Tooling

- Design tokens (colors, typography) live in `src/theme/tokens.ts` — wire them into any styling solution you like
- For unit testing, [Jest](https://jestjs.io/) is already installed
- Use our prettier, eslint, and typescript config for static testing
  `npm run lint`, `npm run format:check`, `npm run typecheck`

## Before you submit

Make sure every box ticks — on a clean machine, not just yours:

- [ ] `docker compose up` starts your backend — PHP or Node — together with its database
- [ ] `npm install`, then `npm start` runs the frontend (on `http://localhost:5173`) against it
- [ ] All tests pass: `npm test`
- [ ] Lint, formatting and types are clean: `npm run lint && npm run format:check && npm run typecheck`
- [ ] Your README explains the setup and where the OpenAPI schema lives

Feel free to update the README with any notes, feedback or comments.

**That's it! Good luck!**

---

## Solution notes

### Running it

```bash
docker compose up        # PostgreSQL + backend API on http://localhost:3000/api
npm install
npm start                # frontend on http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:3000`, so the frontend and
the API share one origin: the session cookie works without any CORS setup.
Ports can be changed with `BACKEND_PORT` and `POSTGRES_PORT`, and the todo key
format with `TODO_KEY_PREFIX` (default `ZEN`) and `TODO_KEY_DIGITS` (default `5`),
e.g. `TODO_KEY_PREFIX=ABC docker compose up`.

### OpenAPI schema

- **Static file:** [`backend/openapi.json`](./backend/openapi.json), generated from
  the code with `npm run openapi` in `backend/`
- **Swagger UI:** http://localhost:3000/api/docs (while `docker compose up` is running)
- **Live JSON / YAML:** http://localhost:3000/api/docs/openapi.json, `/api/docs/openapi.yaml`

| Method | Path                 | Description                                            |
| ------ | -------------------- | ------------------------------------------------------ |
| POST   | `/api/auth/register` | Create an account and log in (sets the session cookie) |
| POST   | `/api/auth/login`    | Log in (sets the session cookie)                       |
| POST   | `/api/auth/logout`   | End the session, clear the cookie                      |
| GET    | `/api/auth/me`       | The logged-in user (401 when there is no session)      |
| GET    | `/api/todos`         | All todos of the logged-in user                        |
| POST   | `/api/todos`         | Create a todo; the server assigns the key              |
| GET    | `/api/todos/{key}`   | One todo, e.g. `/api/todos/ZEN00001`                   |
| PATCH  | `/api/todos/{key}`   | Edit title/description, or set `completed` true/false  |
| DELETE | `/api/todos/{key}`   | Delete a todo                                          |
| GET    | `/api/health`        | Health check (used by Docker)                          |

### Backend

Node.js instead of PHP: [NestJS 12](https://nestjs.com) (TypeScript, ESM) on
PostgreSQL 17, with [Drizzle ORM](https://orm.drizzle.team) for typed SQL and
migrations. The code lives in [`backend/`](./backend).

- **Why NestJS:** modules, dependency injection, guards and DTO validation are
  close to Symfony's structure, and `@nestjs/swagger` builds the OpenAPI schema
  from the same DTO classes that validate requests, so docs and validation
  cannot drift apart.
- **Why PostgreSQL + Drizzle:** relational data with real constraints (unique
  keys per user, foreign keys with cascade), transactions and row locks for key
  generation. Drizzle stays close to SQL, so every query is easy to read and
  defend. Migrations are plain SQL in `backend/drizzle/` and run on startup.
- **Auth:** server-side sessions. Login sets an `HttpOnly`, `SameSite=Lax`
  cookie holding a random 256-bit token. The database stores only its SHA-256,
  so logout or a deleted account ends the session immediately. Passwords are
  hashed with scrypt (Node's built-in crypto). An unknown username and a wrong
  password get the same answer in the same time.
- **CSRF:** `SameSite=Lax`, plus Nest's built-in CSRF protection, which rejects
  state-changing requests that the browser marks as cross-site
  (`Sec-Fetch-Site` / `Origin`).
- **Ownership:** every todo query is filtered by the logged-in user's id.
  Another user's todo answers 404, so its existence is not revealed.
- **Todo keys** (`backend/src/todos/todos.service.ts`): every user row has a
  `todo_counter`. Creating a todo runs
  `UPDATE users SET todo_counter = todo_counter + 1 … RETURNING` and the
  `INSERT` in one transaction. The update locks that user's row, so concurrent
  creates queue up and each one gets its own number. Other users are not
  blocked. The counter never goes down, so a deleted todo's key is never reused.
  A unique index on `(user_id, key)` is a safety net. The digit count is a
  minimum width: number 100000 with 5 digits becomes `ZEN100000`, not an error.

Backend checks (run inside `backend/`, after `npm install`):

```bash
npm run typecheck
npm test            # unit tests (Vitest)
npm run test:e2e    # e2e against the docker compose database: auth, CRUD,
                    # isolation, 25 concurrent creates
```

The root `npm run lint` and `npm run format:check` cover `backend/` as well.

### Frontend

React 19 + TypeScript in [`src/`](./src), matching `prototype/index.html`:
login and register, the task list (To-do / Completed, empty state), quick
actions (complete/incomplete, edit, delete), the task detail, and the
new/edit form.

- **Routing:** React Router. `/login`, `/register`, `/`, `/todos/new`,
  `/todos/:key`, `/todos/:key/edit`. Route guards send guests to the login
  page and back to where they were going after login.
- **Stateful fetching:** TanStack Query handles loading, error and success
  states, caching and refetching. Completing and deleting tasks are optimistic:
  the change shows at once and is rolled back if the server refuses it.
- **Error handling:** load errors show an alert with "Try again". Form errors
  appear in the form. Failed quick actions show a toast. A 401 from any request
  means the session ended and leads to the login page. A failed background
  refresh keeps the last known data on screen.
- **Component system** (`src/components/`): Button / ButtonLink / IconButton,
  Checkbox (a native input, round like in the prototype), Card, TextField,
  PasswordField, Menu (WAI-ARIA menu button: arrow keys, Escape), Alert,
  Spinner / LoadingState, Toast, EmptyState, Avatar, Icon, Logo.
- **Styling:** CSS Modules. `src/theme/tokens.ts` is turned into CSS custom
  properties (`--colors-fill-brand`, …) by a small tested utility, so the
  tokens stay the single source of truth with no styling library.
- **i18n:** every UI string is in `src/i18n/en.json`.
- **Tests (Jest + Testing Library):** utilities (token → CSS variables, error
  messages, form validation, task partitioning, formatting) and page tests
  against a mocked API: login, list, quick actions, rollback, detail.

### Notes on the brief

- **Chakra UI contradiction.** The design hand-off comment in
  `prototype/index.html` says to build the UI with Chakra UI ("Please build the
  UI with Chakra UI rather than plain CSS or another UI library"). It also
  claims that `src/theme/tokens.ts` was "authored for Chakra's theme system".
  This contradicts the brief, which says to wire the tokens into "any styling
  solution you like", and `tokens.ts` itself, which describes the tokens as
  "framework-free". I followed the README, since it is the assignment brief.
  The prototype comment reads like a design-team preference, not a
  requirement.
- **PHP vs. Node.** The brief strongly advises PHP and accepts Node/TypeScript.
  I chose NestJS because it is the stack I can defend best when extending the
  project live.
