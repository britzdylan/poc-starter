<script setup lang="ts">
import { Upload, User } from '@lucide/vue'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{
    id: string
    src?: string | null
    alt?: string
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg'
    accept?: string
  }>(),
  {
    src: null,
    alt: '',
    disabled: false,
    size: 'md',
    accept: 'image/png, image/jpeg, image/webp',
  }
)

const emit = defineEmits<{
  (e: 'select', file: File): void
  (e: 'remove'): void
}>()

const input = ref<HTMLInputElement | null>(null)

const sizeClasses = { sm: 'size-16', md: 'size-24', lg: 'size-32' }
const iconClasses = { sm: 'size-6', md: 'size-8', lg: 'size-12' }

function openPicker() {
  if (!props.disabled) input.value?.click()
}

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) emit('select', file)
  target.value = ''
}
</script>

<template>
  <div class="flex items-center gap-4">
    <div class="group relative">
      <div :class="cn('relative flex shrink-0 overflow-hidden rounded-full bg-muted', sizeClasses[size])">
        <img v-if="src" :src="src" :alt="alt" class="aspect-square size-full object-cover" >
        <div v-else class="flex size-full items-center justify-center text-muted-foreground">
          <User :class="iconClasses[size]" />
        </div>
      </div>
      <button
        type="button"
        :disabled="disabled"
        :aria-label="$t('formInputs.avatar.upload')"
        class="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-foreground/50 opacity-0 transition-opacity group-hover:opacity-100 disabled:cursor-not-allowed"
        @click="openPicker"
      >
        <Upload class="size-6 text-background" />
      </button>
    </div>
    <div class="flex flex-col gap-2">
      <div class="flex gap-2">
        <Button type="button" variant="outline" size="sm" :disabled="disabled" @click="openPicker">
          {{ src ? $t('formInputs.avatar.change') : $t('formInputs.avatar.upload') }}
        </Button>
        <Button v-if="src" type="button" variant="ghost" size="sm" :disabled="disabled" @click="emit('remove')">
          {{ $t('formInputs.avatar.remove') }}
        </Button>
      </div>
      <p class="text-xs text-muted-foreground">{{ $t('formInputs.avatar.fileTypes') }}</p>
    </div>
    <input :id="id" ref="input" type="file" :name="id" :accept="accept" class="hidden" @change="onChange" >
  </div>
</template>
