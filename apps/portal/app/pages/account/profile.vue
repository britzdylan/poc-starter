<script setup lang="ts">
import { User } from '@lucide/vue'
import * as z from 'zod'
import { toast } from 'vue-sonner'
import type { UpdateProfilePayload } from '@poc/types'
import AccountNavigation from '~/components/composed/AccountNavigation.vue'
import ChangeEmailForm from '~/components/composed/ChangeEmailForm.vue'
import AvatarForm from '~/components/composed/AvatarForm.vue'
import FormField from '~/components/ui/form-field/FormField.vue'

definePageMeta({
  i18n: {
    paths: {
      en: '/account/profile',
    },
  },
})

const nameRegex = /^[\p{L}\s\-'.]+$/u
const { user } = useAuth()
const { updateProfile } = useAccount()
const { t } = useI18n()

const { handleSubmit, isSubmitting, meta, resetForm } = useForm<UpdateProfilePayload>({
  initialValues: {
    firstName: user.value?.firstName ?? '',
    lastName: user.value?.lastName ?? '',
  },
  validationSchema: zodSchema(
    z.object({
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
    })
  ),
})

const onSubmit = handleSubmit(async (values) => {
  const { message, success } = await updateProfile(values)
  if (success) {
    toast.success(t(`MessageCodes.${message}`))
    resetForm({ values })
  } else {
    toast.error(t(`ErrorCodes.${message}`))
  }
})
</script>

<template>
  <div class="flex w-full grow flex-col">
    <AccountNavigation :page-title="t('profilePage.title')">
      <div class="flex w-full flex-col gap-8">
        <div class="flex items-start gap-3.5">
          <div class="grid size-10 shrink-0 place-items-center rounded-md bg-muted text-foreground">
            <User class="size-5" />
          </div>
          <div class="min-w-0 flex-1">
            <h2 class="text-base font-semibold text-foreground">{{ t('profilePage.heading') }}</h2>
            <p class="mt-0.5 max-w-prose text-sm text-muted-foreground">
              {{ t('profilePage.description') }}
            </p>
          </div>
        </div>

        <AvatarForm />

        <form @submit.prevent="onSubmit">
          <section class="rounded-lg border border-border bg-card p-5">
            <h3 class="text-sm font-semibold text-foreground">{{ t('profilePage.personal.title') }}</h3>
            <p class="mt-1 text-sm text-muted-foreground">{{ t('profilePage.personal.description') }}</p>
            <div class="mt-4 flex flex-col gap-4">
              <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField id="firstName" :disabled="isSubmitting" :label="t('profilePage.form.firstName.label')" />
                <FormField id="lastName" :disabled="isSubmitting" :label="t('profilePage.form.lastName.label')" />
              </div>
              <Button class="w-max" type="submit" :disabled="!meta.dirty || isSubmitting">
                {{ isSubmitting ? t('profilePage.form.submit.loading') : t('profilePage.form.submit.label') }}
              </Button>
            </div>
          </section>
        </form>

        <ChangeEmailForm />
      </div>
    </AccountNavigation>
  </div>
</template>
