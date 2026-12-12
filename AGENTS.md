# AGENTS.md

Guide for AI coding agents working in this repository.

## Project

Hiring entry task: candidates build a full-stack todo app ("Zentask"). This repo ships a frontend scaffold (React 19 + Vite + TypeScript, Jest installed) and a clickable prototype with mocked data. There is no backend: the candidate builds it (PHP strongly advised, Node/TypeScript acceptable). It must start with `docker compose up`, use cookie-based auth, and ship an OpenAPI schema. The candidate then builds the frontend against their own API, matching the prototype.

## Structure

- `src/` - React + TypeScript frontend: `api/` (fetch client, TanStack Query hooks), `components/` (UI building blocks, CSS Modules), `pages/`, `layouts/`, `routes/` (auth guards), `utils/` (tested helpers), `test/` (render + API mock helpers for Jest)
- `backend/` - REST API: NestJS 12 (ESM) + PostgreSQL + Drizzle ORM, Vitest tests; `backend/openapi.json` is the generated OpenAPI schema
- `docker-compose.yml` - starts PostgreSQL and the backend (`docker compose up`)
- `src/theme/tokens.ts` - design tokens (colors, typography)
- `prototype/index.html` - clickable prototype with mocked data; the target UI
- `README.md` - submission checklist, setup and technical decisions (the original brief: https://github.com/Omnetic/entry-task#readme)

## Commands

- `npm start` - run the dev server (Vite, http://localhost:5173)
- `npm test` - run unit tests (Jest)
- `npm run lint` - eslint, check only
- `npm run format:check` - prettier, check only
- `npm run eslint` - lint (auto-fixes)
- `npm run prettify` - format with Prettier (writes files)
- `npm run typecheck` - TypeScript check, no emit

Backend (inside `backend/`): `npm run start:dev`, `npm run typecheck`, `npm test` (unit), `npm run test:e2e` (needs the compose database), `npm run db:generate` (new migration after a schema change), `npm run openapi` (regenerate `openapi.json` after an API change).

Code must pass eslint, prettier and typecheck:
`npm run lint && npm run format:check && npm run typecheck && npm test`

## Links

- [README.md](./README.md)
- [prototype/index.html](./prototype/index.html)

## Before you start

- Read README.md
- Read prototype/index.html
