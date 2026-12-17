<script setup lang="ts">
import type { Component } from "vue"
import type { RouteNamedMapI18n } from "vue-router/auto-routes"
import {
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"

export interface NavItem {
    title: string
    to: keyof RouteNamedMapI18n
    icon?: Component
}

const route = useRoute()

defineProps<{
    items: NavItem[]
}>()

function isActive(item: NavItem): boolean {
    if (!item.to) return false
    return String(route.name).replace('___en', '') === item.to
}
</script>

<template>
    <SidebarGroup>
        <SidebarGroupContent class="flex flex-col gap-4">
            <SidebarMenu>
                <SidebarMenuItem v-for="item in items" :key="item.title">
                    <NuxtLinkLocale :to="item.to">
                        <SidebarMenuButton :is-active="isActive(item)" size="lg" class="cursor-pointer text-base" :tooltip="item.title">
                            <component :is="item.icon" v-if="item.icon" />
                            <p>{{ item.title }}</p>
                        </SidebarMenuButton>
                    </NuxtLinkLocale>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarGroupContent>
    </SidebarGroup>
</template>
