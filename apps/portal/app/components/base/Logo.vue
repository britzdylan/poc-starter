<script setup lang="ts">
import { Box } from '@lucide/vue'

defineProps<{
  href?: string
  iconOnly?: boolean
  homeLabel?: string
}>()

const appConfig = useAppConfig()
</script>

<template>
  <a :href="href" class="inline-flex items-center gap-2" :aria-label="homeLabel">
    <span class="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
      <Box class="size-5" aria-hidden="true" />
    </span>
    <span v-if="!iconOnly" class="text-xl leading-none font-semibold text-foreground">
      {{ appConfig.name }}
    </span>
  </a>
</template>
