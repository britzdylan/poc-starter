import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  ssr: false,
  appId: 'poc-portal',
  nitro: {
    preset: 'static',
  },
  runtimeConfig: {
    public: {
      apiUrl: 'http://localhost:3333/api',
      uploadsUrl: 'http://localhost:3333/uploads',
      websiteUrl: 'http://localhost:4321',
    },
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  telemetry: false,
  css: ['~/assets/css/tailwind.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  experimental: {
    typedPages: true,
  },
  modules: ['@nuxt/eslint', 'shadcn-nuxt', '@nuxtjs/i18n', '@vee-validate/nuxt', '@pinia/nuxt'],
  shadcn: {
    prefix: '',
    componentDir: '@/components/ui',
  },
  i18n: {
    customRoutes: 'meta',
    locales: [{ code: 'en', name: 'English', file: 'en.json' }],
    strategy: 'prefix_except_default',
    defaultLocale: 'en',
  },
  veeValidate: {
    autoImports: true,
    componentNames: {
      Form: 'VeeForm',
      Field: 'VeeField',
      FieldArray: 'VeeFieldArray',
      ErrorMessage: 'VeeErrorMessage',
    },
  },
})
