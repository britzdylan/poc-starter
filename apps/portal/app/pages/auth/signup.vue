<script setup lang="ts">
import { toast } from 'vue-sonner'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import type { SignupCredentials } from '@poc/types'
import Logo from '~/components/base/Logo.vue'
import FormField from '~/components/ui/form-field/FormField.vue'
import PasswordField from '~/components/ui/form-field/PasswordField.vue'

definePageMeta({
  layout: 'guest',
  i18n: {
    paths: {
      en: '/auth/signup',
    },
  },
})

const { t } = useI18n()
const { signup } = useAuth()
const nameRegex = /^[\p{L}\s\-'.]+$/u
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/
const submittedEmail = ref<string | null>(null)

const { errors, handleSubmit, resetField, isSubmitting } = useForm<SignupCredentials>({
  validateOnMount: false,
  validationSchema: zodSchema(
    z
      .object({
        email: z
          .string({ message: 'formFieldValidation.required' })
          .min(1, { message: 'formFieldValidation.required' })
          .email({ message: 'formFieldValidation.invalidEmail' }),
        firstName: z
          .string({ message: 'formFieldValidation.required' })
          .min(1, { message: 'formFieldValidation.required' })
          .max(80, { message: 'formFieldValidation.max' })
          .regex(nameRegex, { message: 'formFieldValidation.invalidName' }),
        lastName: z
          .string({ message: 'formFieldValidation.required' })
          .min(1, { message: 'formFieldValidation.required' })
          .max(80, { message: 'formFieldValidation.max' })
          .regex(nameRegex, { message: 'formFieldValidation.invalidName' }),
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
  name: 'signupForm',
})

const onSubmit = handleSubmit(async (values) => {
  const { message, success } = await signup(values)
  resetField('password')
  resetField('password_confirmation')

  if (success) {
    toast.success(t(`MessageCodes.${message}`))
    submittedEmail.value = values.email
  } else {
    toast.error(t(`ErrorCodes.${message}`))
  }
})
</script>

<template>
  <main class="m-auto flex w-full max-w-lg flex-col items-center gap-2 px-4">
    <Logo />
    <template v-if="submittedEmail">
      <h1 class="text-center text-4xl font-semibold text-foreground">{{ $t('signupPage.success.title') }}</h1>
      <p class="mb-6 text-center text-muted-foreground">
        {{ $t('signupPage.success.description', { email: submittedEmail }) }}
      </p>
      <NuxtLinkLocale to="auth-login" class="text-sm underline">{{ $t('signupPage.loginLink') }}</NuxtLinkLocale>
    </template>
    <template v-else>
      <h1 class="mb-8 text-center text-4xl font-semibold text-foreground">{{ $t('signupPage.title') }}</h1>
      <form class="flex w-full flex-col gap-3" @submit.prevent="onSubmit">
        <FormField
          id="firstName"
          :error="errors.firstName"
          :label="$t('signupPage.form.firstName.label')"
          :placeholder="$t('signupPage.form.firstName.placeholder')"
        />
        <FormField
          id="lastName"
          :error="errors.lastName"
          :label="$t('signupPage.form.lastName.label')"
          :placeholder="$t('signupPage.form.lastName.placeholder')"
        />
        <FormField
          id="email"
          :error="errors.email"
          :label="$t('signupPage.form.email.label')"
          type="email"
          :placeholder="$t('signupPage.form.email.placeholder')"
        />
        <PasswordField
          id="password"
          :error="errors.password"
          :label="$t('signupPage.form.password.label')"
          type="password"
          :placeholder="$t('signupPage.form.password.placeholder')"
        />
        <PasswordField
          id="password_confirmation"
          :error="errors.password_confirmation"
          :label="$t('signupPage.form.password_confirmation.label')"
          type="password"
          :placeholder="$t('signupPage.form.password_confirmation.placeholder')"
        />
        <Button type="submit" :disabled="isSubmitting">
          {{ isSubmitting ? $t('signupPage.form.submit.loading') : $t('signupPage.form.submit.label') }}
        </Button>
      </form>
      <NuxtLinkLocale to="auth-login" class="text-sm underline">{{ $t('signupPage.loginLink') }}</NuxtLinkLocale>
    </template>
  </main>
</template>
