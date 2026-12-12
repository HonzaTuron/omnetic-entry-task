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

**Everything at once** (needs Docker and Node 22+):

```bash
npm install
npm run dev              # database + backend in the background, then the frontend
npm run dev:down         # stop the database and backend
```

**Backend only**, API on http://localhost:3000/api:

```bash
docker compose up        # PostgreSQL + backend
```

**Frontend only**, on http://localhost:5173 (needs the backend running):

```bash
npm install
npm start
```

**Backend with live reload**, outside Docker (only the database runs in it):

```bash
docker compose stop backend    # free port 3000 if the container is running
docker compose up -d --wait db
cd backend
npm install
npm run start:dev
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

### Overview

- **Backend** ([`backend/`](./backend)): NestJS 12 (TypeScript, ESM),
  PostgreSQL 17, Drizzle ORM. Cookie sessions, per-user todo keys, OpenAPI.
- **Frontend** ([`src/`](./src)): React 19, React Router 8, TanStack Query 5,
  CSS Modules driven by `src/theme/tokens.ts`, i18next. It covers the
  prototype's screens: login, register, task list (To-do / Completed, empty
  state), quick actions menu, task detail, new/edit form.

Checks:

```bash
# repository root: frontend, plus lint and formatting of backend/ too
npm run lint && npm run format:check && npm run typecheck && npm test

# backend/ (after npm install there)
npm run typecheck
npm test            # unit tests (Vitest)
npm run test:e2e    # e2e against the docker compose database: auth, CRUD,
                    # isolation between users, 25 concurrent creates
```

### Technical decisions

Each entry gives the decision, why I made it, the alternatives I rejected and
what it costs.

#### Backend

**NestJS instead of PHP/Symfony.** The brief prefers PHP. I chose the stack I
can extend most confidently in a live session. Nest is structurally close to
Symfony (modules, dependency injection, guards, validated DTOs), and the
frontend and backend share one language. _Cost:_ it is not the team's stack.

**PostgreSQL.** The data is relational, and the rules are best enforced by the
database: foreign keys with cascade, a unique `(user_id, key)` index, a unique
index on `lower(username)`. Transactions and row locks are needed for key
generation. _Rejected:_ SQLite (one writer at a time, which would hide the
concurrency question rather than answer it) and MongoDB (no relational
constraints).

**Drizzle ORM, used directly.** Queries read like SQL, so every one of them is
easy to explain. Schema changes are generated by `drizzle-kit` into plain SQL
files ([`backend/drizzle/`](./backend/drizzle)) that are committed and applied
on startup. _Rejected:_ Prisma (its own schema language and a generated client:
more abstraction between the code and the SQL) and TypeORM (decorator entities,
less predictable queries). I also skipped `@nestjs/drizzle` (version 0.0.x):
the database provider is about 20 lines. _Cost:_ migrations at startup assume
one backend instance; with several, they would run as a release step.

**Todo keys from a per-user counter** ([`todos.service.ts`](./backend/src/todos/todos.service.ts)).
Each user row has a `todo_counter`. Creating a todo runs
`UPDATE users SET todo_counter = todo_counter + 1 … RETURNING` and the `INSERT`
in one transaction. The update locks the user's row, so concurrent creates
queue up and each one gets the next number. If the insert fails, the bump rolls
back with it, so no number is skipped. The counter never goes down, so deleted
keys are never reused. The unique index is a safety net. _Rejected:_
`MAX(number) + 1` (reuses the key of a deleted last todo, and races without a
lock), a database sequence (forbidden by the brief, and global rather than per
user), and insert-and-retry on conflict (works, but wastes work under
contention). _Cost:_ creates for the same user run one after another, which is
fine for a todo list. Other users are never blocked. `TODO_KEY_DIGITS` is a
minimum width: todo 100000 with 5 digits is `ZEN100000`, not an error.

**Server-side sessions instead of JWT.** Login stores a random 256-bit token in
an `HttpOnly`, `SameSite=Lax` cookie. The database keeps only its SHA-256, so a
leaked database cannot be replayed as cookies. Logging out deletes the row, so
the session ends at once, and the user is loaded on every request. _Rejected:_
a JWT (cannot be revoked without a denylist, which brings the database lookup
back), `express-session` (one more dependency and store adapter for the same
thing), and `@nestjs/authentication` (version 0.1.x with a lot of hidden
behaviour, while the brief asks to build auth). _Cost:_ one primary-key lookup
per request.

**scrypt from `node:crypto` for passwords.** Memory-hard and built into Node,
so there is no native addon to compile in Docker (bcrypt and argon2 need one).
The cost parameters are stored with each hash, so they can be raised later.
An unknown username still checks a dummy hash, so the response time does not
reveal which usernames exist. Both cases get the same message.

**CSRF: `SameSite=Lax` plus Fetch Metadata.** Nest 12's built-in
`enableCsrfProtection()` rejects state-changing requests that the browser
marks as cross-site (`Sec-Fetch-Site`, with an `Origin` fallback). Allowed
origins come from `TRUSTED_ORIGINS`. _Rejected:_ CSRF tokens (double submit),
which add a token round-trip to every client for no gain in current browsers.

**Usernames, not e-mails,** as the prototype asks. They are unique regardless
of case, and the original casing is kept for display.

**Todos are addressed by key** (`/api/todos/ZEN00001`), like the prototype's
URLs. The key is unique per user and every query is scoped to the logged-in
user. A UUID remains the internal primary key. **Another user's todo answers
404, not 403,** so its existence is not revealed.

**One `PATCH` for edits and completion** instead of separate
complete/incomplete endpoints. It is a single partial update, so the client
sends only what changed. Completing an already completed todo keeps the
original `completedAt`.

**Validation and OpenAPI from the same DTO classes.** `class-validator` rules
(with unknown properties rejected) also feed `@nestjs/swagger`, so the
documentation cannot drift from what the API accepts.
[`backend/openapi.json`](./backend/openapi.json) is generated in Nest's
preview mode, so no database is needed.

**Tests against a real database.** Key generation is only correct if the row
locks really work, so the e2e suite runs against PostgreSQL and fires 25
creates in parallel, rather than mocking the database. Unit tests cover the
pure parts (key formatting, password hashing, cookie parsing). The test runner
is Vitest, Nest 12's default.

**Docker:** a multi-stage `node:22-alpine` image that runs as the unprivileged
`node` user, with a health check. Compose starts the backend only once
PostgreSQL is healthy.

#### Frontend

**Vite proxy instead of CORS.** `npm start` forwards `/api` to the backend, so
the browser sees one origin. The session cookie works with `SameSite=Lax` and
there is no CORS or `credentials` setup. In production, one reverse proxy would
serve both.

**TanStack Query instead of hand-written `useEffect` fetching.** It provides
loading, error and success states, caching, request de-duplication,
cancellation, retries and invalidation. Retries apply to network and 5xx errors
only, never to 4xx. A global handler treats any 401 as an ended session and
sends the user to the login page.

**Optimistic updates for complete and delete, not for create.** Toggling and
deleting show at once and roll back with a toast if the server refuses. Create
waits for the server, because the server assigns the key the UI shows. A failed
background refresh keeps the last known data on screen, with a retry banner,
instead of replacing the list with an error.

**React Router 8 in declarative mode.** Route guards are layout routes
(`RequireAuth`, `GuestOnly`), and a guest is sent back to the page they asked
for after logging in. _Rejected:_ data-mode loaders, because TanStack Query
already owns the data.

**CSS Modules with tokens as CSS custom properties.** A small tested utility
turns `src/theme/tokens.ts` into variables (`--colors-fill-brand`, …) that the
CSS Modules use. Tokens stay the single source of truth, hover, focus and media
queries stay plain CSS, and there is no runtime styling library. _Rejected:_
Chakra UI (see the note below), a CSS-in-JS runtime (styled-components was just
removed from the scaffold), and Tailwind (it would duplicate the tokens in its
own config).

**Own small component library, built for accessibility:** a native checkbox
under the round styling, labels with `aria-invalid` and `aria-describedby`, a
WAI-ARIA menu button for quick actions (arrow keys, Escape, focus return), a
"stretched link" so a whole row opens the detail and can still be reached with
the keyboard, and toasts in an `aria-live` region. The icons from
`src/assets/icons` are inlined as one `Icon` component, so they take
`currentColor` without an SVGR build plugin.

**Validation on both sides.** The client mirrors the backend rules for quick
feedback, and the server stays authoritative. For 4xx answers the server's
message is shown ("Username is already taken"). Network and 5xx errors get a
generic message.

**Every UI string in i18n** (`src/i18n/en.json`), keeping the scaffold's
i18next setup.

**Page tests render the whole app** with a `MemoryRouter` and a mocked `fetch`
(stateful where a refetch follows a change). They do not mock hooks, so the
tests go through routing, guards, caching and rollback as the browser does.

### Changes to the scaffold

- `tsconfig.json`: `moduleResolution: "bundler"` (the right setting for Vite),
  needed because React Router 8 is published through package `exports`.
- React 19.2.0 to 19.3, because React Router 8 requires at least 19.2.7.
- Jest: tests limited to `src/` (the backend has its own runner), mappers for
  CSS Modules and SVGs, Babel for the ES-module-only dependencies of React
  Router, a test-only Babel plugin for `import.meta`, and a `TextEncoder`
  polyfill for jsdom.
- `GlobalStyles`: the reset gave every element a grey background, which made
  white cards impossible. It now sets the background on `body` only and emits
  the token variables.
- The `Welcome` placeholder page is removed. Generated files
  (`backend/openapi.json`, Drizzle snapshots) are in `.prettierignore`.
- Backend: Vitest 5 (installing Vitest 4 hit an npm bug), and the
  `@nestjs/observe` telemetry module that the Nest CLI adds was removed.

### Known limitations and next steps

- No rate limiting on login and registration (next: `@nestjs/throttler`).
- `GET /api/todos` is not paginated (next: a cursor on the todo number).
- Delete has no confirmation or undo, as in the prototype (next: an undo
  toast).
- `docker compose` runs over plain HTTP, so `SESSION_COOKIE_SECURE=false`.
  Behind HTTPS, set it to `true`.
- Expired sessions are cleaned up only when their user logs in again (next: a
  scheduled cleanup).
- Frontend API types are written by hand from the OpenAPI schema (next:
  generate them with `openapi-typescript`).
- No browser end-to-end tests (next: Playwright over `docker compose`).
- `npm audit` reports a moderate advisory in `i18next`. It came with the
  scaffold, and the fix is a major-version upgrade.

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
- **PHP vs. Node.** See "NestJS instead of PHP/Symfony" above.
