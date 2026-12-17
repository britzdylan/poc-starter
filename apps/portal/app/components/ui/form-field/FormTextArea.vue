<script setup lang="ts">
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { FieldError } from '@/components/ui/field-error'

interface Props {
  id: string
  label: string
  placeholder?: string
  required?: boolean
  name?: string
  error?: string
  showError?: boolean
  rows?: number
}

withDefaults(defineProps<Props>(), {
  required: false,
  showError: true,
  rows: 4,
})
</script>

<template>
  <div class="grid gap-2 w-full h-max">
    <div class="flex items-center">
      <Label :for="id">{{ label }}</Label>
      <!-- optional slot to render actions next to the label (e.g. additional info) -->
      <slot name="label-right" />
    </div>
    <Textarea
      :id="id"
      :placeholder="placeholder"
      :required="required"
      :name="name || id"
      :rows="rows"
    />
    <FieldError :show="showError" :error="error" />
  </div>
</template>
