<script setup lang="ts">
import Logo from '~/components/base/Logo.vue'

definePageMeta({
  layout: 'guest',
  i18n: {
    paths: {
      en: '/account/confirm-email/[token]',
    },
  },
})

const route = useRoute()
const { confirmEmailChange } = useAccount()
const state = ref<'loading' | 'success' | 'error'>('loading')
const code = ref<string>('')

onBeforeMount(async () => {
  const { success, message } = await confirmEmailChange(String(route.params.token))
  code.value = message ?? ''
  state.value = success ? 'success' : 'error'
})
</script>

<template>
  <main class="m-auto flex w-full max-w-lg flex-col items-center gap-4 px-4 text-center">
    <Logo />
    <h1 v-if="state === 'loading'" class="text-2xl font-semibold">{{ $t('confirmEmailPage.loading') }}</h1>
    <template v-else>
      <h1 class="text-3xl font-semibold">
        {{ state === 'success' ? $t('confirmEmailPage.successTitle') : $t('confirmEmailPage.errorTitle') }}
      </h1>
      <p class="text-muted-foreground">
        {{ state === 'success' ? $t(`MessageCodes.${code}`) : $t(`ErrorCodes.${code}`) }}
      </p>
      <NuxtLinkLocale to="index" class="text-sm underline">{{ $t('confirmEmailPage.continueLink') }}</NuxtLinkLocale>
    </template>
  </main>
</template>
