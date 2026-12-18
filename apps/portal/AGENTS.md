# Portal (Nuxt 4 SPA)

Client-side only (`ssr: false`, static Nitro preset). Talks to the API at `runtimeConfig.public.apiUrl` (default `http://localhost:3333/api`) with cookie sessions. Architecture copied from the FormWire portal.

## Commands

Run from `apps/portal`.

```bash
npm run dev           # http://localhost:3000, needs the API running
npm run check-types   # nuxt typecheck (vue-tsc)
npm run lint
npm run build         # nuxt generate to .output/public
```

## Architecture

### Shape of the app

A static SPA: `nuxt generate` emits HTML/JS to `.output/public`, served from any static host. There is no Nuxt server, no server routes and no SSR data fetching; everything runs in the browser and all data comes from the API.

```
 app.vue ─► NuxtLayout ─► NuxtPage
             │
             ├─ layouts/guest.vue     auth/*, account/confirm-email/*, status/*
             └─ layouts/default.vue   sidebar (AppSidebar) + header (NotificationBell) + page slot + Toaster

 page (pages/**)          fetches in onBeforeMount, handles loading / empty / error, shows toasts
   ▼
 composable (useAuth, useAccount, useNotifications, use<Feature>)
   │                       one function per endpoint, returns ApiResult<T>, writes useState
   ▼
 useApi()                  $fetch with baseURL = apiUrl, credentials: 'include', global 401/5xx handling
   ▼
 API /api/*  (paths from ROUTE_MAP, types from @poc/types)
```

### Navigation and auth

1. Every navigation runs `middleware/01.auth.global.ts`.
2. `status/*` and `account/confirm-email/*` are public and skip the check.
3. Otherwise, if `auth-user` state is empty it calls `useAuth().fetchUser()` (`GET /api/auth/me`; the session cookie decides the answer). This is how a reload restores the session.
4. Signed-in users are sent away from `auth/*` to the dashboard; signed-out users are sent to `auth/login` with `?redirect=` back to where they were.
5. During use, any API `401` outside `auth/*` clears `auth-user` and goes to login (`useApi`). Any `5xx` raises a Nuxt error; `error.vue` redirects to `status/<code>`.

Pages never check auth themselves; the middleware and `useApi` are the only places.

### State

State is `useState` keyed per area, owned by one composable that is the only writer:

| Key                                         | Owner                                                                            | Holds                                  |
| ------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------- |
| `auth-user`                                 | `useAuth` (also updated by `useAccount` after profile, avatar and email changes) | the signed-in `IUser` or `null`        |
| `account-email-preferences`                 | `useAccount`                                                                     | email preference toggles               |
| `inbox-notifications`, `inbox-unread-count` | `useNotifications`                                                               | the bell's inbox page and unread count |
| `*-loading`                                 | each composable                                                                  | request in flight                      |

A feature adds its own prefixed keys in its own `use<Feature>` composable. Add a Pinia store in `app/stores/` only when a page and its children share a working set too large for props (the starter has none yet).

### Data contract with the API

- Requests and responses are typed with `@poc/types`; paths come from `ROUTE_MAP` (`fillPath` for params). The API envelope `{ success, message, data }` becomes `ApiResult<T>` through `toSuccessResult` / `fetchCatchHandler`.
- `message` is a code. The page turns it into text with `t('MessageCodes.X')` / `t('ErrorCodes.X')`, so every API code needs a key in `i18n/locales/en.json`.
- Files: avatars upload as `FormData` (`useAccount.uploadAvatar`); the API returns a storage key and `utils/avatarUrl.ts` builds the URL from `runtimeConfig.public.uploadsUrl`.
- Pages that emails link to (activation, reset password, confirm email) have paths that must equal `PAGE_MAP` in `@poc/constants`, because the API builds those links.

### Runtime configuration

`runtimeConfig.public` in `nuxt.config.ts`: `apiUrl` (default `http://localhost:3333/api`), `uploadsUrl` (`http://localhost:3333/uploads`), `websiteUrl` (`http://localhost:4321`). Override at build time with `NUXT_PUBLIC_API_URL`, `NUXT_PUBLIC_UPLOADS_URL`, `NUXT_PUBLIC_WEBSITE_URL`. The API's `PORTAL_URL` and `CORS_ORIGIN` must point back at wherever the portal is served.

### Screens the starter ships

- `auth/`: login, signup, activate/[token], forgot-password, reset-password/[token].
- `account/`: profile (name, avatar), security (email, password, delete account), notifications (email preferences), confirm-email/[token].
- `index.vue`: the dashboard placeholder a POC replaces. `status/[code].vue`: error page.
- Header bell: in-app inbox, refreshed on mount and whenever it opens.

## Layout

- `app/pages`: file-based routes with typed pages. `auth/*` and the email confirmation page use the `guest` layout; everything else requires a session (`app/middleware/01.auth.global.ts`).
- `app/components/ui`: shadcn-vue primitives (new-york style, neutral default theme, reka-ui), plus our own form primitives in `form-field` (`FormField`, `PasswordField`, `FormSelect`, `FormCheckbox`, `FormTextArea`, `FormTags`), `field-error` and `table/utils.ts`.
- `app/components/base`: small reusable pieces with no API access (`Logo`, `NavUser`, `NavMain`, `PageHeader`, `ConfirmDialog`).
- `app/components/composed`: feature components built from `ui` and `base` (`AppSidebar`, `AccountNavigation`, account forms, `AvatarForm`, `NotificationBell`). `NotificationBell` sits in the default layout and is the one component that fetches on mount, because no page owns it.
- `app/composables`: one per API area (`useAuth`, `useAccount`, `useNotifications`), plus `useApi`.
- `app/lib`: non-reactive helpers (`cn`, `valueUpdater`). `app/utils`: auto-imported helpers (`zodSchema`, `avatarUrl`, `relativeTime`).
- `app/app.config.ts`: static UI configuration such as the app name, typed in `index.d.ts`.
- `i18n/locales/en.json`: every user-facing string, including `MessageCodes` and `ErrorCodes` for every API code.

## Coding standards

The email preferences feature is the reference slice: `useAccount.ts` (`getEmailPreferences`, `updateEmailPreferences`), `pages/account/notifications.vue`. For forms, copy `pages/account/profile.vue` or `components/composed/ChangePasswordForm.vue`.

### Language and style

- `<script setup lang="ts">` everywhere. No Options API.
- New files put `<script setup>` first, then `<template>`, with 2-space indentation and no semicolons.
- Keep `npm run lint` and `npm run check-types` at zero errors. No `any` outside `components/ui`. No `console.*`.
- Component files are `PascalCase.vue`; composables are `useThing.ts`; pages are `kebab-case.vue`.
- Rely on Nuxt auto-imports for Vue, Nuxt, Pinia, vee-validate and composables. Import explicitly: types (`import type`), `ui` primitives that are not auto-registered, icons from `@lucide/vue`, `toast` from `vue-sonner`, and `ROUTE_MAP`.

### Data flow

- **Pages fetch, components render.** A page loads what it needs in `onBeforeMount` through composables. Child components receive props or read shared state; they never fetch on mount.
- **Composables own every API call.** Components and pages never call `useApi()` or `$fetch` themselves.
- **Composables write state, components do not.** A composable puts the API result into its `useState` (or a Pinia store) before returning.
- A Pinia store (`app/stores/`) is added only when a page family shares data between a page and its children. Stores only mutate: no fetching, toasts or navigation.
- Update calls return the new record from the API; write that back rather than patching local state by hand.

### Composables

Every API function has the same shape:

```ts
async function updateEmailPreferences(
  payload: EmailPreferences,
): Promise<ApiResult<EmailPreferences>> {
  try {
    const response = await api.put<ApiResponse<EmailPreferences>>(ROUTE_MAP.Notifications, payload)
    emailPreferences.value = response.data
    return toSuccessResult(response)
  } catch (error) {
    return fetchCatchHandler(error)
  }
}
```

- Return `Promise<ApiResult<T>>` and never throw. Callers branch on `success`.
- Paths come from `ROUTE_MAP` in `@poc/constants`; fill params with `fillPath`. No hardcoded URL strings.
- Type requests and responses with `@poc/types`. Do not redeclare an API shape locally.
- Cross-page state uses `useState` with a prefixed key (`'account-email-preferences'`); expose it `readonly` where callers should not write it.
- API composables do not toast, translate or navigate. The global 401 redirect and 5xx error page live in `useApi` and nowhere else.

### Components

- Props and emits are typed: `defineProps<{ ... }>()`, `defineEmits<{ ... }>()`. Use `defineModel` for two-way values.
- `base` components take props and emit events; they do not call API composables. `composed` components may.
- Keep a component to one job; split files that pass roughly 300 lines.
- Do not edit `ui` components to fit one screen. Wrap them in a `base` or `composed` component. Add new shadcn primitives with `npx shadcn-vue@latest add <name>`. Keep the shadcn default (neutral) theme: no brand colours in dashboards.
- Merge classes with `cn()` from `@/lib/utils`.

### Forms

- vee-validate `useForm<Payload>` with `zodSchema(z.object(...))` from `app/utils/zodSchema.ts`; the payload type comes from `@poc/types`. Do not use `toTypedSchema` directly.
- Fields are the `form-field` primitives with an `id` matching the schema key. They wire the label, value, error and ARIA attributes.
- Zod messages are i18n keys: `z.string({ message: 'formFieldValidation.required' })`.
- Mirror the API validator's limits. Submit with `handleSubmit`; disable the button while `isSubmitting`.

### API results and feedback

```ts
const { success, message } = await updateProfile(values)
if (success) toast.success(t(`MessageCodes.${message}`))
else toast.error(t(`ErrorCodes.${message}`))
```

- A new API code needs its key under `MessageCodes` or `ErrorCodes` in `en.json`.
- Branch on codes, not on status numbers or message text (`if (message === 'E_ACCOUNT_UNVERIFIED')`).
- Every page handles loading (`Skeleton`), empty and failed states. Destructive actions go through `ConfirmDialog`.

### i18n and routing

`@nuxtjs/i18n` is always on, English only for now (`locales: [en]`, `strategy: 'prefix_except_default'`, `customRoutes: 'meta'`). A second language is a new locale entry and file, with no code changes.

- No user-facing string in a template or script; keys are nested by page, then element. Interpolate with named params.
- Each page declares its path in `definePageMeta({ i18n: { paths: { en: '/path' } } })`. Paths that emails link to must match `PAGE_MAP` in `@poc/constants`.
- Link with `<NuxtLinkLocale to="route-name">`; navigate with `navigateTo(localePath({ name, params }))`.
- Auth checks live in the global middleware only.

### Styling and accessibility

- Tailwind 4 utilities with the shadcn semantic tokens: `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-destructive`. No hex values, arbitrary colours or inline `style`.
- Shared class recipes go in `app/assets/css/tailwind.css` under `@layer components`.
- Icons from `@lucide/vue`, sized with `size-*`. Icon-only buttons need a translated `aria-label`. Inputs have labels.

## Checklist for a new screen

1. Types and `ROUTE_MAP` entry in the shared packages (rebuild them).
2. Composable functions in the standard shape.
3. Page that fetches in `onBeforeMount` and handles loading, empty and error.
4. Components: `base` for presentation, `composed` for the feature. Add a sidebar entry in `AppSidebar.vue`.
5. All strings and all new API codes in `en.json`.
6. `npm run check-types`, `npm run lint`, then use the screen in the browser as the demo account.
