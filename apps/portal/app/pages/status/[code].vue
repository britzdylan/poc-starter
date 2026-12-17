<template>
    <main class="flex min-h-screen flex-col items-center justify-center p-4 max-w-3xl mx-auto">
        <Logo class="mb-8" />

        <div class="text-center">
            <h1 class="mb-2 text-4xl font-bold">
                {{ currentStatus.title }}
            </h1>

            <p v-if="currentStatus.isError" class="mb-2 text-6xl font-bold text-gray-300">
                {{ code }}
            </p>

            <p class="mb-8 text-gray-600">
                {{ currentStatus.description }}
            </p>

            <Button
                @click="handleAction"
            >
                {{ t('statusPage.action') }}
            </Button>
        </div>
    </main>
</template>

<script setup lang="ts">
import Logo from '~/components/base/Logo.vue'

definePageMeta({
    layout: 'guest',
    i18n: {
        paths: {
            en: '/status/[code]',
        }
    }
})

const route = useRoute('status-code___en')
const toLocalePath = useLocalePath()
const code = computed(() => route.params.code as string)
const message = computed(() => route.query.message as string | undefined)

const { t } = useI18n();

const currentStatus = computed(() => {
    return {
        title: t(`statusPage.${code.value}.title`),
        description: message.value || t(`statusPage.${code.value}.description`),
        isError: /^\d{3}$/.test(code.value) && parseInt(code.value) >= 400
    }
})

const handleAction = () => {
    navigateTo(toLocalePath('auth-login'))
}
</script>
