<script setup lang="ts">
import { Alert, AlertTitle } from '@/components/ui/alert'

interface Props {
  error?: string
  show?: boolean
}

withDefaults(defineProps<Props>(), {
  show: true,
})
</script>

<template>
  <Alert v-if="show && error" variant="destructive" class="p-0 border-0 rounded-none">
    <AlertTitle class="line-clamp-0">{{ $t(error) }}</AlertTitle>
  </Alert>
</template>
