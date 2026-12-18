# API (AdonisJS 7 + Adonia)

## Commands

Run from `apps/api`.

```bash
node ace test                      # unit + functional (SQLite test db)
node ace test unit
node ace test functional
npm run check-types                # node ace codegen && tsc --noEmit
npm run lint
node ace list:routes
node ace db:seed
```

## Stack

- Lucid on SQLite (`tmp/db.sqlite3`; tests use `tmp/test.sqlite3`).
- Session auth with the `web` cookie guard (`config/auth.ts`). The portal sends `credentials: 'include'`; CORS allows credentials.
- VineJS validators, Japa tests, `@adonisjs/limiter` (database store; memory in tests), `@adonisjs/mail` over SMTP (the `apps/mailbox` fake in development), `@adonisjs/drive` fs disk.
- Adonia modules `api`, `auth`, `account`, `notification` (plus `constants`, `contracts`, `types`) vendored in `modules/` from the adonia repo, recorded in `adonia.json`.

## Architecture

### Layers

```
 HTTP request
   │  server middleware: container bindings → force JSON → CORS
   │  router middleware: bodyparser → session → initialize auth
   │  route middleware:  auth() and/or a limiter (start/limiter.ts)
   ▼
 controller          app/controllers         HTTP only: user, validation, one service call, status + envelope
   ▼
 service             app/services            business rules, returns prepareResponse(data, code), emits events
   │
   ├─ app service ─────────► repository   app/repositories   Lucid queries, user-scoped
   │                               ▼
   └─ Adonia module service ► adapter     app/adapters       implements a module contract (store, session, mail, storage)
                                   ▼
                              model       app/models          Lucid model ─► SQLite
```

Errors travel the other way: a service throws `ApiException.from(exceptions.X)` (or Vine throws a validation error, or auth throws 401), and the exception handler from `#modules/api` renders the envelope. Nothing between the throw and the handler catches it.

### Two kinds of service

Both are imported as `#services/<name>_service` and used the same way from controllers.

1. **Adonia module service instances.** `auth_service.ts`, `account_service.ts`, `notification_service.ts`, `inbox_service.ts` are one line each: they call a factory in `app/adapters/` (`createAuthService()`, `createAccountService()`, ...) that builds the module's class from `modules/<module>/service.ts` with the app's adapters. The module defines the behaviour and the contracts (`modules/<module>/contracts`); the app decides storage and transport:

   | Contract                              | Adapter                                  | Backed by                     |
   | ------------------------------------- | ---------------------------------------- | ----------------------------- |
   | `UserStore`                           | `lucid_user_store.ts` (+ `map_user.ts`)  | `User` model                  |
   | `PasswordResetStore`                  | `lucid_password_reset_store.ts`          | `PasswordReset` model         |
   | `SessionManager`                      | `web_session.ts`                         | `web` cookie guard            |
   | `AvatarStorage`                       | `drive_avatar_storage.ts`                | drive `fs` disk               |
   | `MailTransport`                       | `adonis_mail_transport.ts`               | `@adonisjs/mail` SMTP         |
   | `AppNotificationStore` / `InboxStore` | `lucid_app_notification_store.ts`        | `AppNotification` model       |
   | `NotificationPreferenceStore`         | `lucid_notification_preference_store.ts` | preference columns on `users` |

   To change how a module behaves, pass options or a different adapter to its factory, or subclass the module class in the service instance file. Never edit `modules/`.

2. **App services.** `account_settings_service.ts`, `avatar_service.ts` and every POC feature service. They extend `ApiService` from `#modules/api/service`, set a `namespace` that has an entry in `config/modules.ts`, and get data through repositories passed into the constructor (with defaults), so unit tests can pass fakes. An app service may call a module service instance (`avatar_service.ts` calls `account_service.updateProfile`).

Lucid is touched only in repositories (app data) and adapters (module data).

### Auth and sessions

- `config/auth.ts` has one guard, `web` (session cookie, 2h, `httpOnly`, `sameSite: 'lax'`, `secure` in production; `config/session.ts`).
- `AuthController.login` calls `AuthService.loginByEmail(credentials, new WebSession(ctx.auth))`; the `WebSession` adapter calls `auth.use('web').login(user)`. Logout goes through the same adapter; account deletion calls `auth.use('web').logout()` after closing the account.
- Protected routes use `middleware.auth()`; controllers read the user with `auth.getUserOrFail()`. `GET /api/auth/me` is how the portal learns who is signed in.

### Events and notifications

```
 service.emitSafe('Account:UpdateUserPassword', user)       only if listed in config/modules.ts
   ▼
 start/events.ts listener                                    thin: build payload, pick channels
   ▼
 notification_service.send(type, ['email', 'app'], payload)  preference-aware (emailPreferences in the registry)
   ├─ email ─► registry[type].email(payload) ─► ContentMail ─► SMTP (mailbox in dev), 3 attempts (start/mail_delivery.ts)
   └─ app   ─► registry[type].app(payload)   ─► notifications table ─► GET /api/account/inbox ─► portal bell
```

A type needs an `email` handler, an `app` handler, or both in `app/notifications/registry.ts`; `emailPreferences` maps a type to the user preference that can mute its email (`null` means always sent). Email links use `portalUrl('<PAGE_MAP key>', params)`.

### Files

The drive `fs` disk stores under `storage/` and serves it at `/uploads/*` (`config/drive.ts`). Keys are namespaced per user (`avatars/<userId>/<uuid>.<ext>`). The API stores and returns keys, never URLs; the portal builds URLs with `runtimeConfig.public.uploadsUrl`. Uploads are validated with `vine.file` (size, extensions).

### Data

- SQLite through Lucid; the schema is the migrations in `database/migrations` (`database/schema.ts` is generated, do not edit it).
- Tables: `users` (profile, avatar key, email preferences, pending email), `password_resets`, `notifications` (in-app inbox), `rate_limits` (limiter store).
- `database/seed_data` builds the demo accounts used by both the seeder and the tests.

### Endpoints the starter ships

All under `/api`, paths from `ROUTE_MAP`:

- `auth/*` (public, `authLimiter`): register, login, activate, resend activation, forgot / validate / reset password. `DELETE auth/logout` and `GET auth/me` need a session.
- `account/*` (session + `accountLimiter`): profile, avatar, email change, password change, email preferences, delete account, inbox (list, mark one read, mark all read). `POST account/email/confirm` is public with `authLimiter`.
- `GET /api/health`.

## Layout

- `app/controllers` → `app/services` → `app/repositories` → `app/models`.
- `app/validators`: VineJS validators. `app/validators/rules`: custom rules.
- `app/adapters`: implementations of the Adonia contracts (`web_session.ts` is the `SessionManager` backed by the cookie guard).
- `app/services/*_service.ts`: either the instance of an Adonia service (`auth_service.ts`, `account_service.ts`, `inbox_service.ts`, `notification_service.ts`) or an app service.
- `app/constants`: `exceptions.ts` and `response_codes.ts` merge the module catalogs with the app's own codes (`defineCodes`).
- `app/services/avatar_service.ts`: avatar uploads (`POST`/`DELETE /account/avatar`) on the drive `fs` disk. The profile endpoint never accepts an avatar key.
- `app/mails`, `app/notifications/registry.ts`: notification content. A type with an `app` handler also lands in the in-app inbox; send it with the `'app'` channel. `app/utils/portal_url.ts`: links into the portal from `PAGE_MAP`.
- `start/routes.ts` and `start/routes/*.ts`: routes. `start/limiter.ts`: rate limiters. `start/events.ts`: listeners. `config/modules.ts`: which events each service namespace may emit.
- `database/migrations`, `database/factories`, `database/seeders`, `database/seed_data` (shared builders and the demo credentials).

## Coding standards

The account settings (email preferences) feature is the reference slice. Copy its shape: `accounts_controller.ts` (`getNotifications`, `updateNotifications`), `account_settings_service.ts`, `user_repository.ts`, `tests/unit/account_settings_service.spec.ts`, and the preferences test in `tests/functional/auth.spec.ts`.

### Language and style

- ESM TypeScript, Prettier (no semicolons, single quotes, 2 spaces, 100 columns), `@adonisjs/eslint-config`. `modules/`, `.adonisjs/`, `database/schema.ts` are excluded from lint; exclude nothing else.
- Import through the `#` aliases (`#services/*`, `#repositories/*`, `#models/*`, `#codes/*`, `#modules/*`, `#constants`), never relative paths that climb out of a folder. `import type` for type-only imports.
- File names `snake_case` with a role suffix; controllers plural, everything else singular.
- No `any` outside test fakes. No `console.*`; use `logger` with structured fields first.
- Read config with `env.get()` from `#start/env`. A new variable goes in `start/env.ts`, `.env.example` and `.env.test` together.
- No comments (see the root `AGENTS.md`).

### Controllers

- HTTP only: read the user, validate input, call one service method, return its result.
- `auth.getUserOrFail()`; never trust a user id from the request.
- Validate every body with `request.validateUsing(Validator)` and every query string.
- Status from the catalog: `response.status(responseCodes.X.status).json(await ctx.respond(...))`.
- Resourceful method names (`index`, `store`, `show`, `update`, `destroy`); extra actions get a verb name.

### Services

- App services extend `ApiService` from `#modules/api/api_service`, set `namespace`, take repositories as constructor parameters with defaults, and export the class and a default instance.
- No HTTP and no direct database access in services; add a repository method.
- Methods that act on a user's data take `userId` first and load through user-scoped repository methods.
- Return `this.prepareResponse(data, responseCodes.X.code)`. Fail with `ApiException.from(exceptions.X)`.
- Emit events after the write with `this.emitSafe(name, payload)`; the event must be listed under the namespace in `config/modules.ts` or it is dropped.
- Logic that differs from an Adonia module lives in the app (adapters, service instances, app services), never in `modules/`.

### Repositories, models, validators

- Repositories are the only place app services touch Lucid (adapters do the same for modules). Methods are named for what they return and how they are scoped (`findForUserOrFail(userId, id)`).
- Models implement `ModularModel<I...>` with the interface from `@poc/types` when the portal sees them. A new column goes in the migration, the model and the shared type together.
- Validators: one file per resource, compiled validators named `<Action><Resource>Validator`, every field bounded.

### Responses and errors

- Every response is the envelope `{ success, message, data }` (`meta` for pages, `errors` for validation).
- `message` is a code: `M_*` in `#codes/response_codes`, `E_*` in `#codes/exceptions`. Add app codes to `appResponseCodes` / `appExceptions` and their translations to `apps/portal/i18n/locales/en.json`.
- Do not catch errors to reformat them; the exception handler renders the envelope.

### Routes

- Paths come from `ROUTE_MAP` in `@poc/constants`; add the path there first.
- Everything is under the `api` prefix. Every route is behind `middleware.auth()` or deliberately public with a limiter from `start/limiter.ts`.
- Reference controllers through `controllers` from `#generated/controllers`.
- A feature with more than a few routes gets its own file in `start/routes/`.

### Events and notifications

- List the event in `config/modules.ts`, register the listener in `start/events.ts`. Listeners stay thin and call `notificationService`.
- A new email is a type in `app/notifications/registry.ts` sent with `ContentMail`. Convert module user DTOs with `toMailRecipient`. Links into the portal use `portalUrl('<PAGE_MAP key>', params)`.

### Database and seeders

- Schema changes are new migrations (`node ace make:migration`). Every `up` has a working `down`.
- Seeders only touch `@poc.test` accounts and are idempotent. Logins come from `database/seed_data/credentials.ts`.

### Tests

- Happy-path functional test per endpoint; unit tests for app services with fake repositories.
- Functional tests wrap the group in `testUtils.db().wrapInGlobalTransaction()`, build routes from `ROUTE_MAP`, authenticate with `.loginAs(user)`, assert status and code from the catalogs.
- Data comes from `database/factories`.

## Checklist for a new endpoint

1. Path in `ROUTE_MAP`, shared types in `@poc/types`; rebuild both packages.
2. Migration and model, if the schema changes.
3. Repository methods, user-scoped.
4. Service method, with codes added to the catalogs.
5. Validator, controller action, route with auth or a limiter.
6. Event listed and listened to, if anything reacts to it.
7. Tests; translations for new codes in the portal.
8. `npm run check-types`, `npm run lint`, `node ace test`.
