# AGENTS.md

## Overview

- NestJS 11 + TypeScript monorepo (`nest-cli.json`) with four independently started apps:
  - `apps/auth-api` — port 3001, global prefix `/api/auth`
  - `apps/administrative-api` — port 3002, global prefix `/api/admin`
  - `apps/finance-api` — port 3003, global prefix `/api/finance`
  - `apps/docs-api` — port 3000, aggregates Swagger UIs at `/api/docs`
- Shared code lives in `libs/shared/src`; imports use path aliases from `tsconfig.json` (`libs/shared/src`, `tests/*`, `apps/*`), not relative paths across boundaries.
- Infrastructure: PostgreSQL (TypeORM, including password history via trigger), MongoDB (Mongoose, configured in `MongoModule` with an example schema), Redis (cache + BullMQ mail queue), Brevo (email). Node 24.15.x / npm 11.12.x.

## Commands

- Setup: `npm i`, copy `.env.example` to `.env`, `docker compose up -d`.
- Run all dev servers: `npm run start:dev:all`; single app: `npm run start:dev:auth|administrative|finance|docs`.
- Required quality order (matches CI): `npm run lint` -> `npm run format:check` -> `npm run typecheck` -> `npm run test:coverage`.
- Fix formatting with `npm run format` (Prettier: single quotes, trailing commas `all`).
- `npm test` (`vitest run`) includes BOTH `*.spec.ts` and `*.e2e-spec.ts`; `npm run test:e2e` runs only e2e specs. Run a single file: `npx vitest run <path-to-spec>`.
- Build: `npm run build`; production start script currently targets finance-api only (`npm run start:prod`).

## Database & testing gotchas

- TypeORM has `synchronize: false` and there is no migration tool. Schema is `init-db/01-initial-schema.sql`; update it alongside matching entities in `libs/shared/src/modules/database/postgres/entities` (DB columns are snake_case, explicitly mapped to camelCase properties).
- `password_history` is maintained by the `trg_users_password_history` trigger (records the previous hash on password changes and keeps the 5 most recent per user); application code only reads it for reuse validation inside a user-locked transaction.
- Docker only executes `init-db/` when the Postgres volume is first created. After schema changes, reset with `docker compose down -v && docker compose up -d` (destroys local data) or apply SQL manually. CI loads the SQL into a fresh Postgres before tests.
- E2E tests require a live Postgres matching env vars (`.env` is loaded by Vitest; `docker compose up -d` first). Tests clean up their own rows; the DB is not reset between specs, so always delete created records in `afterEach`/`afterAll`. `USER_REPOSITORY_FOR_TESTS.deleteCreatedMocks()` cleans users created through that helper.
- Test apps are cached per process by `tests/setup/compile-apps.ts` (`getAuthApp`, `getFinanceApp`, etc.) and called with Fastify `app.inject()`. `tests/setup/e2e.ts` resets mocks after each test and closes apps after all.
- The auth test app overrides `MailService`, `MailProcessor`, and the Bull mail queue with mocks (see `tests/setup/mocks/external-services.mock.ts`); finance/admin/docs apps are not mocked.
- Bypass auth in e2e with `mockAuthenticatedUser(user)` (`tests/helpers/auth.helper.ts`), which spies on `JwtAuthGuard.prototype.canActivate`. `createUser(dataSource)` in `tests/helpers/user.helper.ts` creates a persisted user.
- Vitest runs with `fileParallelism: false` and loads `.env` via Vite; CI expects Postgres on `localhost:5432`.

## Code conventions

- Feature modules live under `apps/<app>/src/modules/<feature>/` with per-action files: `controllers/<action>.controller.ts`, `services/<action>.service.ts`, DTOs in `dto/{io,request,query-params,route-params}/`, tests in `__tests__/`, and `index.ts` barrel exports in every directory. Controllers are thin and delegate to a single-action service class with `execute()`.
- Register new feature modules in the app module's `imports`; add `RouterModule.register` entries for URL path prefixes. Export feature barrels from the app's `modules/index.ts`.
- Shared database access uses repository interfaces + injection tokens (e.g. `WISHLIST_REPOSITORY`, defined in `repositories/<name>/<name>.repository.interface.ts`). Register new repositories in `PostgresModule` (`useExisting`, provider, exports). MongoDB schemas follow the example in `libs/shared/src/modules/database/mongo/schemas/example.schema.ts` and are registered in `MongoModule`.
- Request DTOs use `class-validator`/`class-transformer` (including `@Transform` trimming) and `@ApiProperty`; IO DTOs are plain TypeScript types. Global `ValidationPipe` uses `transform: true`, `whitelist: true`, `forbidNonWhitelisted: true`, so unknown fields must be rejected.
- Protected controllers use `@UseGuards(JwtAuthGuard, PasswordChangeRequiredGuard)` and `@CurrentUser()`; `AuthModule` must be imported by the feature module. `Authorization` checks in services typically return 404 when the team is missing/inactive and 403 when membership is missing/inactive.
- Email is sent asynchronously via BullMQ: enqueue with `MailQueueService.enqueueMailWithTemplate(...)`, consumed by `MailProcessor`/`MailService`; do not call Brevo inline from feature code.
- Each app configures Swagger in its `main.ts` (`/openapi.json`, UI disabled); `docs-api` points Swagger UI at the other apps' JSON URLs. User-facing messages are in Portuguese.
- Lint uses `eslint.config.mjs` only; root `.eslintrs.js` is legacy and unused.
