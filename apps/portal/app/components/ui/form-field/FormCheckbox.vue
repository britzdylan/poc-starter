<script setup lang="ts">
import { computed } from 'vue'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { FieldError } from '@/components/ui/field-error'
import { useField } from 'vee-validate'

interface Props {
  id: string
  label: string
  required?: boolean
  showError?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  required: false,
  showError: true,
})

const errorId = computed(() => `${props.id}-error`)

const { value, errorMessage } = useField<boolean>(() => props.id)
const hasError = computed(() => props.showError && !!errorMessage.value)
</script>

<template>
  <div class="grid gap-2 w-full h-max">
    <div class="flex items-center gap-2">
      <Checkbox
        :id="id"
        v-model="value"
        :checked="value"
        :name="id"
        :required="required"
        :aria-invalid="hasError"
        :aria-describedby="hasError ? errorId : undefined"
        :aria-required="required"
        @update:checked="value = $event"
      />
      <slot>
        <Label :for="id" class="cursor-pointer">{{ label }}</Label>
      </slot>
    </div>
    <FieldError :id="errorId" :show="showError" :error="errorMessage" role="alert" aria-live="polite" />
  </div>
</template>
