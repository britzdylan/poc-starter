<script setup lang="ts">
import { Label } from '@/components/ui/label'
import { FieldError } from '@/components/ui/field-error'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

interface SelectOption {
  value: string
  label: string
}

interface Props {
  id: string
  label: string
  placeholder?: string
  required?: boolean
  name?: string
  error?: string
  showError?: boolean
  options: SelectOption[]
}

const props = withDefaults(defineProps<Props>(), {
  required: false,
  showError: true,
})

defineEmits<{
  'update:modelValue': [value: string]
}>()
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
    <NativeSelect
:id="id" v-model="value" :name="id" class="w-full" :aria-invalid="hasError"
      :aria-describedby="hasError ? errorId : undefined" :required="required">
      <NativeSelectOption disabled="true" value="" class="text-muted-foreground">
        {{ placeholder }}
      </NativeSelectOption>
      <NativeSelectOption v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </NativeSelectOption>
    </NativeSelect>
    <FieldError :id="errorId" :show="showError" :error="errorMessage" role="alert" aria-live="polite" />
  </div>
</template>
