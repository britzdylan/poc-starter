<script setup lang="ts">
import { AlertTriangle } from '@lucide/vue'
import * as z from 'zod'
import { toast } from 'vue-sonner'
import type { DeleteAccountPayload } from '@poc/types'
import ConfirmDialog from '~/components/base/ConfirmDialog.vue'
import FormField from '~/components/ui/form-field/FormField.vue'
import { AlertDialogCancel } from '~/components/ui/alert-dialog'
import { Button } from '~/components/ui/button'

const { deleteAccount } = useAccount()
const { t } = useI18n()
const localePath = useLocalePath()

const open = ref(false)

const { handleSubmit, isSubmitting, resetForm } = useForm<{ confirmPassword: string }>({
  validateOnMount: false,
  initialValues: { confirmPassword: '' },
  validationSchema: zodSchema(
    z.object({
      confirmPassword: z
        .string({ message: 'formFieldValidation.required' })
        .min(1, { message: 'formFieldValidation.required' })
        .max(255, { message: 'formFieldValidation.max' }),
    })
  ),
})

watch(open, (isOpen) => {
  if (!isOpen) resetForm()
})

const onSubmit = handleSubmit(async (values) => {
  const payload: DeleteAccountPayload = { password: values.confirmPassword }
  const { success, message } = await deleteAccount(payload)

  if (success) {
    open.value = false
    toast.success(t(`MessageCodes.${message}`))
    await navigateTo(localePath({ name: 'auth-login' }))
  } else {
    toast.error(t(`ErrorCodes.${message}`))
  }
})
</script>

<template>
  <section class="rounded-lg border border-destructive/20 bg-card p-5">
    <div class="flex items-start gap-3.5">
      <div class="grid size-10 shrink-0 place-items-center rounded-md bg-destructive/10 text-destructive">
        <AlertTriangle class="size-5" />
      </div>
      <div class="min-w-0 flex-1">
        <h3 class="text-sm font-semibold text-foreground">{{ t('securityPage.deleteAccount.title') }}</h3>
        <p class="mt-1 text-sm text-muted-foreground">{{ t('securityPage.deleteAccount.description') }}</p>
        <ConfirmDialog
          v-model:open="open"
          :title="t('securityPage.deleteAccount.dialog.title')"
          :description="t('securityPage.deleteAccount.dialog.description')"
        >
          <template #trigger>
            <Button type="button" variant="destructive" class="mt-4">
              {{ t('securityPage.deleteAccount.action') }}
            </Button>
          </template>
          <form id="delete-account-form" class="flex flex-col gap-2" @submit.prevent="onSubmit">
            <FormField
              id="confirmPassword"
              type="password"
              :label="t('securityPage.deleteAccount.dialog.password')"
              :disabled="isSubmitting"
            />
          </form>
          <template #footer>
            <AlertDialogCancel :disabled="isSubmitting">
              {{ t('securityPage.deleteAccount.dialog.cancel') }}
            </AlertDialogCancel>
            <Button type="submit" form="delete-account-form" variant="destructive" :disabled="isSubmitting">
              {{ t('securityPage.deleteAccount.dialog.confirm') }}
            </Button>
          </template>
        </ConfirmDialog>
      </div>
    </div>
  </section>
</template>
