<script setup lang="ts">
import {
  TagsInput,
  TagsInputInput,
  TagsInputItem,
  TagsInputItemDelete,
  TagsInputItemText,
} from '@/components/ui/tags-input'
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
  modelValue?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  required: false,
  showError: true,
  modelValue: () => [],
})

defineEmits<{
  'update:modelValue': [value: string[]]
}>()

const errorId = computed(() => `${props.id}-error`)

const { value, errorMessage } = useField<string[] | undefined>(() => props.id);
const hasError = computed(() => props.showError && !!errorMessage.value)
</script>

<template>
  <div class="grid gap-2 w-full h-max">
    <div class="flex items-center">
      <Label :for="id">{{ label }}</Label>
      <!-- optional slot to render actions next to the label -->
      <slot name="label-right" />
    </div>
    <TagsInput v-model="value">
      <TagsInputItem v-for="item in value" :key="item" :value="item">
        <TagsInputItemText />
        <TagsInputItemDelete />
      </TagsInputItem>

      <TagsInputInput
:id="id" class="min-h-7" :placeholder="placeholder" :required="required" :aria-invalid="hasError"
        :aria-describedby="hasError ? errorId : undefined" />
    </TagsInput>
    <FieldError :id="errorId" :show="showError" :error="errorMessage" role="alert" aria-live="polite" />
  </div>
</template>
