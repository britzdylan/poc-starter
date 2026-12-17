<script setup lang="ts">
import Logo from '~/components/base/Logo.vue'

definePageMeta({
  layout: 'guest',
  i18n: {
    paths: {
      en: '/auth/activate/[token]',
    },
  },
})

const route = useRoute()
const { activateAccount } = useAuth()
const state = ref<'loading' | 'success' | 'error'>('loading')
const code = ref<string>('')

onBeforeMount(async () => {
  const { success, message } = await activateAccount(String(route.params.token))
  code.value = message ?? ''
  state.value = success ? 'success' : 'error'
})
</script>

<template>
  <main class="m-auto flex w-full max-w-lg flex-col items-center gap-4 px-4 text-center">
    <Logo />
    <template v-if="state === 'loading'">
      <h1 class="text-2xl font-semibold">{{ $t('activatePage.loading') }}</h1>
    </template>
    <template v-else-if="state === 'success'">
      <h1 class="text-3xl font-semibold">{{ $t('activatePage.successTitle') }}</h1>
      <p class="text-muted-foreground">{{ $t(`MessageCodes.${code}`) }}</p>
      <Button as-child>
        <NuxtLinkLocale to="auth-login">{{ $t('activatePage.loginLink') }}</NuxtLinkLocale>
      </Button>
    </template>
    <template v-else>
      <h1 class="text-3xl font-semibold">{{ $t('activatePage.errorTitle') }}</h1>
      <p class="text-muted-foreground">{{ $t(`ErrorCodes.${code}`) }}</p>
      <NuxtLinkLocale to="auth-login" class="text-sm underline">{{ $t('activatePage.loginLink') }}</NuxtLinkLocale>
    </template>
  </main>
</template>
