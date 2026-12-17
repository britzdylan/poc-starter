<script setup lang="ts">
import { toast } from 'vue-sonner'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import Logo from '~/components/base/Logo.vue'
import PasswordField from '~/components/ui/form-field/PasswordField.vue'

definePageMeta({
  layout: 'guest',
  i18n: {
    paths: {
      en: '/auth/reset-password/[token]',
    },
  },
})

const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const { validatePasswordResetToken, updatePassword } = useAuth()
const token = String(route.params.token)
const state = ref<'loading' | 'ready' | 'invalid'>('loading')
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/

onBeforeMount(async () => {
  const { success } = await validatePasswordResetToken(token)
  state.value = success ? 'ready' : 'invalid'
})

const { errors, handleSubmit, isSubmitting } = useForm<{ password: string; password_confirmation: string }>({
  validationSchema: zodSchema(
    z
      .object({
        password: z
          .string({ message: 'formFieldValidation.required' })
          .regex(passwordRegex, { message: 'formFieldValidation.invalidPassword' }),
        password_confirmation: z
          .string({ message: 'formFieldValidation.required' })
          .min(1, { message: 'formFieldValidation.required' }),
      })
      .refine((data) => data.password === data.password_confirmation, {
        message: 'formFieldValidation.passwordsMismatch',
        path: ['password_confirmation'],
      })
  ),
  name: 'resetPasswordForm',
})

const onSubmit = handleSubmit(async (values) => {
  const { success, message } = await updatePassword({ token, ...values })
  if (success) {
    toast.success(t(`MessageCodes.${message}`))
    await navigateTo(localePath({ name: 'auth-login' }))
  } else {
    toast.error(t(`ErrorCodes.${message}`))
  }
})
</script>

<template>
  <main class="m-auto flex w-full max-w-lg flex-col items-center gap-2 px-4">
    <Logo />
    <h1 class="mb-6 text-center text-4xl font-semibold text-foreground">{{ $t('resetPasswordPage.title') }}</h1>
    <p v-if="state === 'loading'" class="text-muted-foreground">{{ $t('resetPasswordPage.loading') }}</p>
    <template v-else-if="state === 'invalid'">
      <p class="text-center text-muted-foreground">{{ $t('ErrorCodes.E_INVALID_TOKEN') }}</p>
      <NuxtLinkLocale to="auth-forgot-password" class="text-sm underline">{{ $t('resetPasswordPage.requestNewLink') }}</NuxtLinkLocale>
    </template>
    <form v-else class="flex w-full flex-col gap-3" @submit.prevent="onSubmit">
      <PasswordField
        id="password"
        :error="errors.password"
        :label="$t('resetPasswordPage.form.password.label')"
        type="password"
        :placeholder="$t('resetPasswordPage.form.password.placeholder')"
      />
      <PasswordField
        id="password_confirmation"
        :error="errors.password_confirmation"
        :label="$t('resetPasswordPage.form.password_confirmation.label')"
        type="password"
        :placeholder="$t('resetPasswordPage.form.password_confirmation.placeholder')"
      />
      <Button type="submit" :disabled="isSubmitting">
        {{ isSubmitting ? $t('resetPasswordPage.form.submit.loading') : $t('resetPasswordPage.form.submit.label') }}
      </Button>
    </form>
  </main>
</template>
