<script setup lang="ts">
import { ref } from 'vue'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FieldError } from '@/components/ui/field-error'
import { Eye, EyeOff } from '@lucide/vue'
import { useField } from 'vee-validate';

interface Props {
  id: string
  label: string
  placeholder?: string
  required?: boolean
  showError?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  required: false,
  showError: true,
})

const showPassword = ref(false)

function toggleVisibility() {
  showPassword.value = !showPassword.value
}

const errorId = computed(() => `${props.id}-error`)
const { value, errorMessage } = useField<string | number | undefined>(() => props.id);
const hasError = computed(() => props.showError && !!errorMessage.value)
</script>

<template>
  <div class="grid gap-2 w-full h-max">
    <div class="flex items-center">
      <Label :for="id">{{ label }}</Label>
      <slot name="label-right" />
    </div>
    <div class="relative">
      <Input
        :id="id"
        v-model="value"
        :type="showPassword ? 'text' : 'password'"
        :placeholder="placeholder"
        :required="required"
        :name="id"
        :aria-invalid="hasError"
        :aria-describedby="hasError ? errorId : undefined"
        :aria-required="required"
        class="pr-10"
      />
      <button
        type="button"
        class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        :aria-label="showPassword ? 'Hide password' : 'Show password'"
        @click="toggleVisibility"
      >
        <EyeOff v-if="showPassword" class="size-4" />
        <Eye v-else class="size-4" />
      </button>
    </div>
    <FieldError :id="errorId" role="alert" aria-live="polite" :show="showError" :error="errorMessage" />
  </div>
</template>
