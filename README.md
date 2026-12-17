# POC starter

The starting point for every POC built by the `poc-builder` plugin. Its architecture is taken from FormWire.

## What is in it

| Path                     | What it is                                                        | Stack                                                                                                                                     |
| ------------------------ | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/api`               | REST API, port 3333                                               | AdonisJS 7, Adonia modules (auth, account, notification), Lucid on SQLite, cookie sessions, VineJS, Japa                                  |
| `apps/portal`            | Dashboard SPA, port 3000                                          | Nuxt 4 (`ssr: false`), shadcn-vue with the default neutral theme, FormWire's form primitives, Pinia, vee-validate + zod, i18n, Tailwind 4 |
| `apps/website`           | Marketing site, port 4321                                         | Astro (static), Tailwind 4. A placeholder: swap in a suitable free template                                                               |
| `apps/mailbox`           | Local email catcher. SMTP on 1025, inbox at http://localhost:8025 | Node (`smtp-server`)                                                                                                                      |
| `packages/types`         | Types shared by the API and the portal                            | `tsc` to `dist/`                                                                                                                          |
| `packages/constants`     | `ROUTE_MAP`, `PAGE_MAP`, `fillPath`                               | `tsc` to `dist/`                                                                                                                          |
| `packages/eslint-plugin` | The `poc/no-comments` rule                                        | plain JS                                                                                                                                  |

Out of the box you get these flows, working end to end:

- sign up, then activate by email;
- log in and log out;
- forgot password and reset;
- profile, change email with confirmation, change password, email preferences, delete account;
- an in-app notification inbox API.

## Setup

Requires Node 24 and npm 11.

```bash
npm install
npm run setup   # .env with a fresh APP_KEY, shared packages, migrations, demo seed
npm run dev     # api, portal, website, mailbox
```

Log in at http://localhost:3000 as `demo@poc.test` with the password `Password123!`. Emails land in the inbox at http://localhost:8025.

Set `TURBO_TELEMETRY_DISABLED=1` if your network blocks Vercel's telemetry host.

## Commands

```bash
npm run build
npm run check-types
npm run lint
npm run test        # API unit + functional tests
npm run db:seed
```

## Pinned versions

- The root `overrides` pin `@adonisjs/lucid` 22.4.2 and `@adonisjs/http-transformers` 2.3.1. Newer versions change the paginator meta type, and the Adonia `api` module provider then fails to typecheck. Remove the pins once Adonia's provider is fixed.
- `@vee-validate/zod` is overridden to zod 4. The portal wraps it in `app/utils/zodSchema.ts`.
- The Adonia modules were installed from the adonia repo at commit `78d9dc76161159dd79a075ab96a3010c1db2ffd5`.
