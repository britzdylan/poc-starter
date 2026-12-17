<script setup lang="ts">
import { LayoutDashboardIcon } from '@lucide/vue'
import NavMain, { type NavItem } from '@/components/base/NavMain.vue'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import Logo from '@/components/base/Logo.vue'
import NavUser from '@/components/base/NavUser.vue'

const { t } = useI18n()
const localePath = useLocalePath()

const navMain = computed<NavItem[]>(() => [
  { title: t('sidebar.dashboard'), to: 'index', icon: LayoutDashboardIcon },
])
</script>

<template>
  <Sidebar collapsible="offcanvas">
    <SidebarHeader class="border-b border-sidebar-border pb-3">
      <SidebarMenu>
        <SidebarMenuItem>
          <div class="flex items-center gap-3 px-2 py-1">
            <Logo :href="localePath('index')" :home-label="t('sidebar.home')" />
          </div>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <NavMain :items="navMain" />
    </SidebarContent>
    <SidebarFooter>
      <NavUser />
    </SidebarFooter>
  </Sidebar>
</template>
