<template>
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <PageHeader v-if="pageTitle" :page-title="pageTitle" />
        <div
            class="flex w-full items-stretch gap-0.5 overflow-x-auto border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <NuxtLinkLocale
v-for="tab in tabs" :key="tab.to" :to="tab.to"
                class="relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-0 bg-transparent px-3.5 pt-2.5 pb-3 text-[13.5px] font-medium transition-colors outline-none hover:text-foreground focus-visible:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:rounded-sm after:absolute after:inset-x-2.5 after:-bottom-px after:h-0.5 after:rounded-t-sm after:bg-primary after:transition-opacity [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
                :class="route.name === tab.routeName
                    ? 'font-semibold text-foreground after:opacity-100'
                    : 'text-muted-foreground after:opacity-0'"
                :aria-current="route.name === tab.routeName ? 'page' : undefined">
                <component :is="tab.icon" class="size-4" />
                {{ tab.label }}
            </NuxtLinkLocale>
        </div>
        <div class="grow w-full">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
import { Bell, ShieldCheck, User } from '@lucide/vue'
import type { Component } from 'vue'
import type { RouteNamedMapI18n } from 'vue-router/auto-routes'
import PageHeader from '~/components/base/PageHeader.vue'

defineProps<{ pageTitle?: string }>()

const route = useRoute()
const { t } = useI18n()

const tabs = computed<{ to: keyof RouteNamedMapI18n; routeName: string; label: string; icon: Component }[]>(() => [
    { to: 'account-profile', routeName: 'account-profile___en', label: t('accountNavigation.profile'), icon: User },
    { to: 'account-security', routeName: 'account-security___en', label: t('accountNavigation.security'), icon: ShieldCheck },
    { to: 'account-notifications', routeName: 'account-notifications___en', label: t('accountNavigation.notifications'), icon: Bell },
])
</script>