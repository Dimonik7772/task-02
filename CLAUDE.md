# mediateka-api

REST API for personal media lists. Local learning project, no frontend. Layers: router → controller → service, in `src/<feature>/` with tests beside them.

## Checks

Run after a code change:

- `npm run typecheck`
- `npm run lint`
- `npm run format:check`

## Reuse before writing new

Request handling:

- `express.json()` is not global: each router adds it where a body is read, after `authenticate` on protected routes.
- `validate({ body, query, params })` in `src/middleware/validate.ts`: every input goes through it with a Zod schema.
- `authenticate` and `getAuthUser(res)` in `src/middleware/authenticate.ts`: protect a route and read the current user.
- `readSessionToken`, `setSessionCookie`, `clearSessionCookie` in the same file: all session cookie access.
- `errorHandler` in `src/middleware/error-handler.ts` shapes every error. Services throw `createError(status, message)` from `http-errors`; throw a `ZodError` for a field-level 400.

Domain:

- `applyCompletionRule` in `src/media/completion-rule.ts`: every write of `status`, `rating` or `completedAt`.
- `mediaSelect` and type `MediaItem` in `src/media/media.service.ts`: the public shape of an item.
- `hashToken` in `src/helpers/hash-token.ts`: session tokens.

Schemas (extend these):

- `src/media/media.schema.ts`: `mediaTypeSchema`, `mediaStatusSchema`, `ratingSchema`, `createMediaSchema`, `updateMediaSchema`, `listMediaQuerySchema`, `mediaIdParamsSchema`. `titleSchema` is module-private.
- `src/auth/auth.schema.ts`: `registerSchema`, `loginSchema`. `emailSchema` is module-private.

Singletons: `env` (`src/config/env.ts`), `prisma` (`src/db/prisma.ts`), `logger` (`src/logger.ts`).

## Traps

- Parsed query and params are in `res.locals.query` and `res.locals.params`. `req.query` and `req.params` stay raw. Only the body is replaced in place.
- Every media query filters by `userId`. Another user's item returns 404, the same as a missing one.
- The database has no CHECK constraints. Rating range, title length and the completion rule exist only in application code.
- `prisma/seed.ts` writes rows directly and repeats the completion rule. Change it together with the rule.
- The Vitest global setup (`vitest.global-setup.ts`) deletes `test.db` and applies migrations to it. Router tests delete all users before each test.
- `npm run db:reset` erases `dev.db`. Ask the user before running it.

## Docs

- `PRD.md`: read before changing behavior (statuses, rating, deletion, privacy, list options) or adding a feature. It holds the business rules and planned features; ask the user before deciding a rule it does not cover.
- `ROADMAP.md`: read before picking or starting a task.
- `specs/`: read the feature's spec before planning, implementing or changing that feature.
- `docs/openapi.yaml`: describes every endpoint; update it in the same change as the code when an endpoint changes (path, request fields, constraints, responses, errors or a business rule).

A change of API behavior outside the current task, even a small fix, is a separate task: add it to `ROADMAP.md` and write its spec in `specs/` before changing the code. A fix that restores behavior a spec already describes needs neither.
