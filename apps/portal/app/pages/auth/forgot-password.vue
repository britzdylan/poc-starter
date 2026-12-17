<template>
    <main class="px-4 w-full max-w-lg m-auto flex flex-col items-center gap-2">
        <Logo />
        <h1 class="text-4xl font-semibold text-foreground text-center">{{ $t('forgotPasswordPage.title') }}</h1>
        <h2 class="text-xl text-foreground text-center mb-8">{{ $t('forgotPasswordPage.subtitle') }}</h2>
        <form class="flex flex-col gap-3 w-full" @submit.prevent="onSubmit">
            <FormField id="email" :error="errors.email" :label="$t('forgotPasswordPage.form.email.label')" type="email" :placeholder="$t('forgotPasswordPage.form.email.placeholder')" :required="false" />
            <Button type="submit" :disabled="isSubmitting">
                {{ isSubmitting ? $t('forgotPasswordPage.form.submit.loading') : $t('forgotPasswordPage.form.submit.label') }}
            </Button>
        </form>
        <NuxtLinkLocale to="auth-login" class="underline text-sm">{{ $t('forgotPasswordPage.backToLoginLink') }}</NuxtLinkLocale>
    </main>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner';
import Logo from '~/components/base/Logo.vue';
import { useForm } from 'vee-validate'
import * as z from 'zod';

definePageMeta({
    layout: 'guest',
    i18n: {
        paths: {
            en: '/auth/forgot-password',
        }
    }
})

const { t } = useI18n()
const { requestPasswordReset } = useAuth()

const { errors, handleSubmit, isSubmitting } = useForm<{ email: string }>({
    validationSchema: zodSchema(
        z.object({
            email: z.string({ message: 'formFieldValidation.required' }).min(1, { message: 'formFieldValidation.required' }).email({ message: 'formFieldValidation.invalidEmail' }),
        })
    ),
    name: 'forgotPasswordForm',
})

const onSubmit = handleSubmit(async values => {
    const { message, success } = await requestPasswordReset(values.email)
    
    if (success) {
        toast.success(t(`MessageCodes.${message}`))
    } else {
        toast.error(t(`ErrorCodes.${message}`))
    }
})
</script>