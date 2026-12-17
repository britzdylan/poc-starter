<script setup lang="ts">
import { toast } from 'vue-sonner'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import type { LoginCredentials } from '@poc/types'
import Logo from '~/components/base/Logo.vue'
import FormField from '~/components/ui/form-field/FormField.vue'
import PasswordField from '~/components/ui/form-field/PasswordField.vue'

definePageMeta({
  layout: 'guest',
  i18n: {
    paths: {
      en: '/auth/login',
    },
  },
})

const { t } = useI18n()
const { login, requestAccountActivation } = useAuth()
const localePath = useLocalePath()
const route = useRoute()

function safeRedirect(value: unknown): string | null {
  if (typeof value !== 'string') return null
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return null
  return value
}

const { errors, handleSubmit, resetField, isSubmitting } = useForm<LoginCredentials>({
  validateOnMount: false,
  validationSchema: zodSchema(
    z.object({
      email: z
        .string({ message: 'formFieldValidation.required' })
        .min(1, { message: 'formFieldValidation.required' })
        .email({ message: 'formFieldValidation.invalidEmail' }),
      password: z
        .string({ message: 'formFieldValidation.required' })
        .min(1, { message: 'formFieldValidation.required' }),
    })
  ),
  name: 'loginForm',
})

const onSubmit = handleSubmit(async (values) => {
  const { message, success } = await login(values)
  resetField('password')

  if (success) {
    toast.success(t(`MessageCodes.${message}`))
    await navigateTo(safeRedirect(route.query.redirect) ?? localePath({ name: 'index' }))
    return
  }

  toast.error(t(`ErrorCodes.${message}`))
  if (message === 'E_ACCOUNT_UNVERIFIED') {
    const resend = await requestAccountActivation(values.email)
    if (resend.success) toast.info(t(`MessageCodes.${resend.message}`))
  }
})
</script>

<template>
  <main class="m-auto flex w-full max-w-lg flex-col items-center gap-2 px-4">
    <Logo />
    <h1 class="mb-8 text-center text-4xl font-semibold text-foreground">{{ $t('loginPage.title') }}</h1>
    <form class="flex w-full flex-col gap-3" @submit.prevent="onSubmit">
      <FormField
        id="email"
        :error="errors.email"
        :label="$t('loginPage.form.email.label')"
        type="email"
        :placeholder="$t('loginPage.form.email.placeholder')"
        :required="false"
      />
      <PasswordField
        id="password"
        :error="errors.password"
        :label="$t('loginPage.form.password.label')"
        type="password"
        :placeholder="$t('loginPage.form.password.placeholder')"
        :required="false"
      >
        <template #label-right>
          <NuxtLinkLocale to="auth-forgot-password" class="ml-auto text-sm underline">
            {{ $t('loginPage.form.password.forgotPassword') }}
          </NuxtLinkLocale>
        </template>
      </PasswordField>
      <Button type="submit" :disabled="isSubmitting">
        {{ isSubmitting ? $t('loginPage.form.submit.loading') : $t('loginPage.form.submit.label') }}
      </Button>
    </form>
    <NuxtLinkLocale to="auth-signup" class="text-sm underline">{{ $t('loginPage.createAccountLink') }}</NuxtLinkLocale>
  </main>
</template>
