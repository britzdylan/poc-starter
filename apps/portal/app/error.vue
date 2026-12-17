<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError<unknown> }>()

const localePath = useLocalePath()

onMounted(() => {
    const statusCode = props.error?.status || 500
    const message = props.error?.message || 'An unexpected error occurred'

    clearError({
        redirect: `${localePath({ name: 'status-code', params: { code: String(statusCode) } })}?message=${encodeURIComponent(message)}`
    })
})
</script>

<template>
    <div />
</template>
