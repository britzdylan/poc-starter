<script setup lang="ts">
import FormField from '~/components/ui/form-field/FormField.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { MailCheck } from '@lucide/vue'
import * as z from 'zod'
import type { ReplaceEmailPayload } from '@poc/types'
import { toast } from 'vue-sonner'

const { user } = useAuth()
const { replaceEmail } = useAccount()
const { t } = useI18n()

const canChange = computed(() => user.value?.authMethod === 'email')

const { handleSubmit, isSubmitting, meta, resetForm } = useForm<ReplaceEmailPayload>({
  initialValues: {
    email: '',
  },
  validationSchema: zodSchema(
    z.object({
      email: z
        .string({ message: 'formFieldValidation.required' })
        .max(254, { message: 'formFieldValidation.max' })
        .email({ message: 'formFieldValidation.invalidEmail' }),
    })
  ),
})

const onSubmit = handleSubmit(async (values) => {
  const { message, success } = await replaceEmail(values)

  if (success) {
    toast.success(t(`MessageCodes.${message}`))
    resetForm()
  } else {
    toast.error(t(`ErrorCodes.${message}`))
  }
})
</script>

<template>
  <section class="rounded-lg border border-border bg-card p-5">
    <h3 class="text-sm font-semibold text-foreground">{{ t('profilePage.changeEmail.title') }}</h3>
    <p class="mt-1 text-sm text-muted-foreground">
      {{ t('profilePage.changeEmail.current', { email: user?.email }) }}
    </p>

    <Alert v-if="user?.pendingEmail" class="mt-4">
      <MailCheck class="size-4" />
      <AlertTitle>{{ t('profilePage.changeEmail.pending.title') }}</AlertTitle>
      <AlertDescription>
        {{ t('profilePage.changeEmail.pending.description', { pendingEmail: user.pendingEmail, email: user.email }) }}
      </AlertDescription>
    </Alert>

    <p v-if="!canChange" class="mt-4 text-sm text-muted-foreground">
      {{ t('profilePage.changeEmail.socialLogin') }}
    </p>
    <form v-else class="mt-4 flex flex-col gap-4" @submit.prevent="onSubmit">
      <p class="text-sm text-muted-foreground">{{ t('profilePage.changeEmail.description') }}</p>
      <div class="grid grid-cols-1 gap-4 md:max-w-md">
        <FormField id="email" :disabled="isSubmitting" :label="t('profilePage.changeEmail.label')" type="email" />
      </div>
      <Button class="w-max" type="submit" :disabled="!meta.dirty || isSubmitting">
        {{ isSubmitting ? t('profilePage.changeEmail.saving') : t('profilePage.changeEmail.submit') }}
      </Button>
    </form>
  </section>
</template>
