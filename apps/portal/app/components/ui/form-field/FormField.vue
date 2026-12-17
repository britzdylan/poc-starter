<script setup lang="ts">
import { computed } from 'vue'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FieldError } from '@/components/ui/field-error'
import { useField } from 'vee-validate';

// Prefer the built-in DOM type HTMLInputTypeAttribute when available.
// Some projects (e.g. server-only TypeScript configs) may not include the
// `dom` lib, so provide a local union fallback for common input types.
type InputType =
  | 'button'
  | 'checkbox'
  | 'color'
  | 'date'
  | 'datetime-local'
  | 'email'
  | 'file'
  | 'hidden'
  | 'image'
  | 'month'
  | 'number'
  | 'password'
  | 'radio'
  | 'range'
  | 'reset'
  | 'search'
  | 'submit'
  | 'tel'
  | 'text'
  | 'time'
  | 'url'
  | 'week'

interface Props {
  id: string
  label: string
  // use the DOM-provided HTMLInputTypeAttribute where available; fall back to InputType
  type?: InputType
  placeholder?: string
  required?: boolean
  showError?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  required: false,
  showError: true,
})

const errorId = computed(() => `${props.id}-error`)

const { value, errorMessage } = useField<string | number | undefined>(() => props.id);
const hasError = computed(() => props.showError && !!errorMessage.value)
</script>

<template>
  <div class="grid gap-2 w-full h-max">
    <div class="flex items-center">
      <Label :for="id">{{ label }}</Label>
      <!-- optional slot to render actions next to the label (e.g. forgot password link) -->
      <slot name="label-right" />
    </div>
    <slot
:attr="{
      id,
      value,
      hasError,
      errorId
    }" >
    <Input
      :id="id"
      v-model="value"
      :disabled="disabled"
      :type="type"
      :placeholder="placeholder"
      :required="required"
      :name="id"
      :aria-invalid="hasError"
      :aria-describedby="hasError ? errorId : undefined"
      :aria-required="required"
    />
    </slot>

    <FieldError :id="errorId" :show="showError" :error="errorMessage" role="alert" aria-live="polite" />
  </div>
</template>
