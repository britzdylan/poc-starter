# Website (Astro)

Static Astro site with Tailwind 4. Placeholder until the POC needs a marketing site. Delete `apps/website` when the POC has no public site; nothing else depends on it.

```bash
npm run dev           # http://localhost:4321
npm run build         # dist/
npm run check-types   # astro check
npm run lint
```

## Architecture

```
 apps/website (static HTML, no server, no API calls)
   │  plain links
   ▼
 apps/portal  /auth/signup, /auth/login, ...   (PUBLIC_PORTAL_URL, default http://localhost:3000)
```

- **Static only.** `astro build` emits plain files to `dist/`. No SSR adapter, no server endpoints, no islands that call the API. Anything that needs a user, data or a form submission belongs in the portal; the website links there.
- **Handoff to the portal** is a link to a portal page built from `PUBLIC_PORTAL_URL` (`src/layouts/Layout.astro`, `src/pages/index.astro`). Those paths must exist in the portal's `pages/` (`/auth/signup`, `/auth/login`); check them when portal routes change.
- **i18n:** Astro's built-in i18n routing (`astro.config.mjs`: `locales: ['en']`, `defaultLocale: 'en'`, no prefix for the default locale). Strings live in `src/i18n/locales/en.json`; `src/i18n/index.ts` exports `useTranslations(locale)`, which returns a `t(key, params)` whose keys are type-checked against `en.json`.
- **Layout:** `src/layouts/Layout.astro` is the shell (head, header with the log in / get started links, footer); `src/pages/*.astro` are file-based pages; `src/styles/global.css` loads Tailwind. Static assets go in `public/`.
- **Configuration** is build-time only: `PUBLIC_*` variables read with `import.meta.env`. `site` in `astro.config.mjs` is the canonical URL.

## Building the real site

- Replace the placeholder with a suitable free Astro template (Astro themes marked free, MIT-licensed) rather than designing from scratch. Keep the template's licence file.
- Keep the template's own structure (its layouts, components and content collections) and wire its calls to action to the portal through `PUBLIC_PORTAL_URL`.
- The website is not a dashboard: it may use the template's brand styling, unlike the portal, which keeps the shadcn default theme.

## i18n

English only for now, but always through i18n:

```astro
---
import { defaultLocale, useTranslations } from '../i18n'
const t = useTranslations(Astro.currentLocale ?? defaultLocale)
---
<h1>{t('home.headline')}</h1>
<p>{t('site.copyright', { year: 2026, name: t('site.name') })}</p>
```

- Every user-facing string, including `<title>`, meta descriptions, `alt` text and `aria-label`s, is a key in `src/i18n/locales/en.json`, nested by page then element (`site.*` and `nav.*` for the shared shell). Interpolate with `{name}` params.
- `<html lang>` comes from the locale, not a literal.
- Internal links use `getRelativeLocaleUrl(locale, path)` from `astro:i18n` so they keep working when a second locale is added.
- When adopting a template, move its copy into `en.json` instead of leaving strings in its components. Long-form content (Markdown/MDX collections) stays in content files, one folder per locale (`src/content/<collection>/en/`).
- Adding a language later: add the locale to `astro.config.mjs` and to `messages` in `src/i18n/index.ts`, and add `src/i18n/locales/<locale>.json` with the same keys.

## Rules

- No comments in `.astro` and `.ts` files. Keep `npm run lint` and `npm run check-types` at zero errors.
- No secrets: every `PUBLIC_*` variable ends up in the shipped HTML.
