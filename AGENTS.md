# POC starter

A Turborepo monorepo for building proof-of-concept products fast. It is the template the `poc-builder` plugin clones for every POC. Its architecture is taken from FormWire.

## Workspace

npm workspaces + Turborepo, Node 24, npm 11.

| Path                                   | What it is                                                                                     |
| -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `apps/api`                             | AdonisJS 7 API with Adonia modules, SQLite, cookie sessions. Read `apps/api/AGENTS.md`         |
| `apps/portal`                          | Nuxt 4 SPA dashboard, shadcn-vue default theme. Read `apps/portal/AGENTS.md`                   |
| `apps/website`                         | Astro static site. Read `apps/website/AGENTS.md`                                               |
| `apps/mailbox`                         | Local SMTP catcher (1025) with an inbox UI and JSON API on 8025. Read `apps/mailbox/AGENTS.md` |
| `packages/types`, `packages/constants` | Shared types and `ROUTE_MAP` / `PAGE_MAP`, consumed from `dist/`                               |
| `packages/eslint-plugin`               | `poc/no-comments`                                                                              |

Delete an app the POC does not need (usually `apps/website`). Nothing else references it: the workspaces glob picks up whichever apps exist.

## Architecture

```
 browser
   │  http://localhost:3000            http://localhost:4321
   ▼                                   ▼
 apps/portal (Nuxt SPA) ◄── links ── apps/website (Astro, static)
   │  fetch, credentials: 'include'
   │  http://localhost:3333/api/*      session cookie
   ▼
 apps/api (AdonisJS) ──► SQLite (apps/api/tmp/db.sqlite3)
   │   ├──► drive fs disk (apps/api/storage), served at /uploads/*
   │   └──► SMTP localhost:1025
   ▼
 apps/mailbox (SMTP catcher, inbox UI on :8025)

 packages/types      shared request/response and model types
 packages/constants  ROUTE_MAP (API paths), PAGE_MAP (portal paths emails link to)
```

- **One API, many clients.** `apps/api` is the only process that owns data, auth and side effects. The portal and the website hold no business logic and never talk to the database, mail or files directly.
- **Contracts live in `packages/`.** An API path exists once in `ROUTE_MAP`; a payload shape exists once in `@poc/types`. The API builds its routes from `ROUTE_MAP` and returns `@poc/types` shapes; the portal calls the same `ROUTE_MAP` entries and types its results with the same types. Change the package first, rebuild it, then both sides.
- **Auth is a cookie session.** `POST /api/auth/login` sets an HTTP-only session cookie on the API origin; every later portal request sends it (`credentials: 'include'`). CORS on the API allows credentials (any origin in development, `CORS_ORIGIN` otherwise). There are no tokens in the browser.
- **Every response is an envelope** `{ success, message, data }`, where `message` is a code (`M_*` or `E_*`). The API picks the code; the portal translates it (`MessageCodes.*`, `ErrorCodes.*` in `en.json`) and branches on it.
- **Side effects go through events.** A service emits an event after its write; `apps/api/start/events.ts` turns it into notifications (email through SMTP to the mailbox, and/or an in-app inbox row the portal's bell shows). Emails link back into the portal through `PAGE_MAP`.
- **Adonia modules are vendored, not forked.** `apps/api/modules/` is a copy of Adonia modules (auth, account, notification, api). The app plugs into them through adapters and service instances in `apps/api/app/`. A POC's own features are ordinary app code beside them.

### Where a POC feature goes

| Need                                                     | Place                                                                                                             |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| New resource or business rule                            | `apps/api`: migration, model, repository, service, validator, controller, route, tests (see `apps/api/AGENTS.md`) |
| New screen                                               | `apps/portal`: composable, page, components, i18n (see `apps/portal/AGENTS.md`)                                   |
| Type or path both sides use                              | `packages/types`, `packages/constants`                                                                            |
| Something that happens after a write (email, inbox item) | event in the service, listener in `apps/api/start/events.ts`, type in `apps/api/app/notifications/registry.ts`    |
| Capability an Adonia module covers (billing, chat, ...)  | install the module into `apps/api` with the Adonia CLI; adapt it in `app/`, never in `modules/`                   |
| Third-party service                                      | a contract in `apps/api/app/`, a fake implementation for local use, the real one behind an env var                |
| Public marketing page                                    | `apps/website`                                                                                                    |

## Non-negotiable stack

- Monorepo with Turborepo.
- API: AdonisJS with Adonia modules. Logic the modules lack, or app-specific behaviour, lives in the app (`app/`), never in `apps/api/modules/`. A gap in a module itself gets fixed in the adonia repo first.
- SPA apps: Nuxt, with this portal's architecture.
- Static sites: Astro.
- Dashboards: shadcn-vue with the default theme.
- Websites: a suitable free template.
- Data: SQLite. External services: an existing local fake, or a very basic one in `apps/`.

## Setup and commands

```bash
npm install
npm run setup       # env, shared packages, migrations, demo seed
npm run dev         # all apps; long-running
npm run build
npm run check-types
npm run lint
npm run test        # API tests
npm run db:seed
```

Demo login: `demo@poc.test` / `Password123!` (`apps/api/database/seed_data/credentials.ts`).

Scope to one workspace with `npx turbo run <task> --filter=api` (names: `api`, `portal`, `website`, `mailbox`, `@poc/types`, `@poc/constants`). After editing `packages/types` or `packages/constants`, rebuild them (`npx turbo run build --filter=./packages/*`).

## Before you say a change is done

1. `npm run check-types` and `npm run lint` at zero errors.
2. `npm run test` if you touched `apps/api`.
3. For portal changes, run the app and use the screen you changed as the demo account.

## Rules

- Never read or print `.env` files. Use `.env.example` to see which variables exist.
- Never copy a credential into code or docs.
- No comments in `.ts`, `.vue` or `.astro` files, including JSDoc and template comments. Tool directives (`eslint-disable`, `@ts-expect-error` and the like) are allowed. `poc/no-comments` enforces this; `eslint --fix` removes them. Vendored `apps/api/modules/`, `apps/portal/app/components/ui/` and generated `.adonisjs/` are excluded.
- i18n is on in every frontend app (portal and website), English only for now. No user-facing string is written in a template or script; it is a key in the app's `en.json`. Adding a language later means adding a locale file and a locale entry, nothing else.
- A type used by both the API and the portal belongs in `packages/types`.
- Paths are defined once in `packages/constants` (`ROUTE_MAP` for the API, `PAGE_MAP` for portal pages that emails link to).
- Line endings are LF (`.gitattributes`).
