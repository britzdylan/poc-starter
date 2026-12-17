# POC starter

A Turborepo monorepo for building proof-of-concept products fast. It is the template the `poc-builder` plugin clones for every POC. Its architecture is taken from FormWire.

## Workspace

npm workspaces + Turborepo, Node 24, npm 11.

| Path                                   | What it is                                                                             |
| -------------------------------------- | -------------------------------------------------------------------------------------- |
| `apps/api`                             | AdonisJS 7 API with Adonia modules, SQLite, cookie sessions. Read `apps/api/AGENTS.md` |
| `apps/portal`                          | Nuxt 4 SPA dashboard, shadcn-vue default theme. Read `apps/portal/AGENTS.md`           |
| `apps/website`                         | Astro static site. Read `apps/website/AGENTS.md`                                       |
| `apps/mailbox`                         | Local SMTP catcher (1025) with an inbox UI and JSON API (`/api/messages?to=`) on 8025  |
| `packages/types`, `packages/constants` | Shared types and `ROUTE_MAP` / `PAGE_MAP`, consumed from `dist/`                       |
| `packages/eslint-plugin`               | `poc/no-comments`                                                                      |

Delete an app the POC does not need (usually `apps/website`). Nothing else references it: the workspaces glob picks up whichever apps exist.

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
- User-facing strings in the portal and website go through i18n.
- A type used by both the API and the portal belongs in `packages/types`.
- Paths are defined once in `packages/constants` (`ROUTE_MAP` for the API, `PAGE_MAP` for portal pages that emails link to).
- Line endings are LF (`.gitattributes`).
