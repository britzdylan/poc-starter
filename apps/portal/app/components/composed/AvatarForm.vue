<script setup lang="ts">
import { toast } from 'vue-sonner'
import AvatarUpload from '~/components/base/AvatarUpload.vue'

const MAX_BYTES = 1024 * 1024
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp']

const { user } = useAuth()
const { uploadAvatar, removeAvatar } = useAccount()
const { t } = useI18n()
const saving = ref(false)

const src = computed(() => avatarUrl(user.value?.avatarKey))

function showResult(success: boolean, message: string | null) {
  if (success) toast.success(t(`MessageCodes.${message}`))
  else toast.error(t(`ErrorCodes.${message}`))
}

async function onSelect(file: File) {
  if (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_BYTES) {
    toast.error(t('formInputs.avatar.fileTypes'))
    return
  }
  saving.value = true
  const { success, message } = await uploadAvatar(file)
  saving.value = false
  showResult(success, message)
}

async function onRemove() {
  saving.value = true
  const { success, message } = await removeAvatar()
  saving.value = false
  showResult(success, message)
}
</script>

<template>
  <section class="rounded-lg border border-border bg-card p-5">
    <h3 class="text-sm font-semibold text-foreground">{{ t('profilePage.avatar.title') }}</h3>
    <p class="mt-1 text-sm text-muted-foreground">{{ t('profilePage.avatar.description') }}</p>
    <div class="mt-4">
      <AvatarUpload
        id="avatar"
        :src="src"
        :alt="t('profilePage.avatar.alt')"
        :disabled="saving"
        @select="onSelect"
        @remove="onRemove"
      />
    </div>
  </section>
</template>
