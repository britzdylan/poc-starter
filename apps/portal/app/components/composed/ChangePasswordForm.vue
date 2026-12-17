<template>
    <section class="rounded-lg border border-border bg-card p-5">
        <h3 class="text-sm font-semibold text-foreground">{{ t('securityPage.changePassword.title') }}</h3>
        <p class="mt-1 text-sm text-muted-foreground">{{ t('securityPage.changePassword.description') }}</p>
        <form class="mt-4 flex flex-col gap-4" @submit.prevent="onSubmit">
            <FormField id="currentPassword" :disabled="isSubmitting" :label="t('securityPage.changePassword.currentPassword')" type="password" />
            <FormField id="newPassword" :disabled="isSubmitting" :label="t('securityPage.changePassword.newPassword')" type="password" />
            <FormField id="newPassword_confirmation" :disabled="isSubmitting" :label="t('securityPage.changePassword.confirmPassword')" type="password" />
            <Button class="w-max" type="submit" :disabled="!meta.dirty || isSubmitting">
                {{ isSubmitting ? t('securityPage.changePassword.saving') : t('securityPage.changePassword.submit') }}
            </Button>
        </form>
    </section>
</template>

<script setup lang="ts">
import FormField from '~/components/ui/form-field/FormField.vue';
import * as z from 'zod';
import type { ReplacePasswordPayload } from '@poc/types';
import { toast } from 'vue-sonner';

const { replacePassword } = useAccount();
const { t } = useI18n();

const { handleSubmit, isSubmitting, meta, resetForm } = useForm<ReplacePasswordPayload>({
    validateOnMount: false,
    initialValues: {
        currentPassword: '',
        newPassword: '',
        newPassword_confirmation: ''
    },
    validationSchema: zodSchema(
        z.object({
            currentPassword: z.string({ message: 'formFieldValidation.required' }).min(1, { message: 'formFieldValidation.required' }),
            newPassword: z.string({ message: 'formFieldValidation.required' }).min(8, { message: 'formFieldValidation.invalidPassword' }),
            newPassword_confirmation: z.string({ message: 'formFieldValidation.required' }).min(1, { message: 'formFieldValidation.required' })
        }).refine(data => data.newPassword === data.newPassword_confirmation, {
            message: 'formFieldValidation.passwordsMismatch',
            path: ['newPassword_confirmation']
        })
    ),
});

const onSubmit = handleSubmit(async values => {
    const { message, success } = await replacePassword(values);

    if (success) {
        toast.success(t(`MessageCodes.${message}`));
    } else {
        toast.error(t(`ErrorCodes.${message}`));
    }
    resetForm()
});
</script>