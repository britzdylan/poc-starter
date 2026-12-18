<script setup lang="ts">
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar"
import { Bell, LogOut, MoreVertical, User } from "@lucide/vue"

const { isMobile } = useSidebar()
const { user, logout } = useAuth()
const localePath = useLocalePath()
const { t } = useI18n()

const avatarSrc = computed(() => avatarUrl(user.value?.avatarKey))

const initials = computed(() => {
    if (!user.value) return ''
    const first = user.value.firstName?.charAt(0) ?? ''
    const last = user.value.lastName?.charAt(0) ?? ''
    return (first + last).toUpperCase()
})


const fullName = computed(() =>
    [user.value?.firstName, user.value?.lastName].filter(Boolean).join(' ') || user.value?.email
)

async function handleLogout() {
    await logout()
    await navigateTo(localePath('auth-login'))
}
</script>

<template>
    <SidebarMenu>
        <SidebarMenuItem>
            <DropdownMenu>
                <DropdownMenuTrigger as-child>
                    <SidebarMenuButton
size="lg"
                        class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                        <Avatar class="h-8 w-8 rounded-lg">
                            <AvatarImage :src="avatarSrc ?? ''" :alt="fullName" />
                            <AvatarFallback class="rounded-lg">
                                {{ initials }}
                            </AvatarFallback>
                        </Avatar>
                        <div class="grid flex-1 text-left text-sm leading-tight">
                            <span class="truncate font-medium">{{ fullName }}</span>
                            <span class="text-muted-foreground truncate text-xs">
                                {{ user?.email }}
                            </span>
                        </div>
                        <MoreVertical class="ml-auto size-4" />
                    </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                    :side="isMobile ? 'bottom' : 'right'" :side-offset="4" align="end">
                    <DropdownMenuLabel class="p-0 font-normal">
                        <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                            <Avatar class="h-8 w-8 rounded-lg">
                                <AvatarImage :src="avatarSrc ?? ''" :alt="fullName" />
                                <AvatarFallback class="rounded-lg">
                                    {{ initials }}
                                </AvatarFallback>
                            </Avatar>
                            <div class="grid flex-1 text-left text-sm leading-tight">
                                <span class="truncate font-medium">{{ fullName }}</span>
                                <span class="text-muted-foreground truncate text-xs">
                                    {{ user?.email }}
                                </span>
                            </div>
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuItem as-child>
                            <NuxtLinkLocale to="account-profile">
                                <User />
                                {{ t('navUser.account') }}
                            </NuxtLinkLocale>
                        </DropdownMenuItem>
                        <DropdownMenuItem as-child>
                            <NuxtLinkLocale to="account-notifications">
                                <Bell />
                                {{ t('navUser.notifications') }}
                            </NuxtLinkLocale>
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem @click="handleLogout">
                        <LogOut />
                        {{ t('navUser.logout') }}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </SidebarMenuItem>
    </SidebarMenu>
</template>
