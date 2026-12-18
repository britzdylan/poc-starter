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
- **Layout:** `src/layouts/Layout.astro` is the shell (head, header with the log in / get started links, footer); `src/pages/*.astro` are file-based pages; `src/styles/global.css` loads Tailwind. Static assets go in `public/`.
- **Configuration** is build-time only: `PUBLIC_*` variables read with `import.meta.env`. `site` in `astro.config.mjs` is the canonical URL.

## Building the real site

- Replace the placeholder with a suitable free Astro template (Astro themes marked free, MIT-licensed) rather than designing from scratch. Keep the template's licence file.
- Keep the template's own structure (its layouts, components and content collections) and wire its calls to action to the portal through `PUBLIC_PORTAL_URL`.
- The website is not a dashboard: it may use the template's brand styling, unlike the portal, which keeps the shadcn default theme.

## Rules

- No comments in `.astro` and `.ts` files. Keep `npm run lint` and `npm run check-types` at zero errors.
- No secrets: every `PUBLIC_*` variable ends up in the shipped HTML.
