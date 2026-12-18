<script setup lang="ts">
import { Bell, CheckCheck } from '@lucide/vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

const { notifications, unreadCount, loading, fetchNotifications, markRead, markAllRead } = useNotifications()
const { locale } = useI18n()
const open = ref(false)

onBeforeMount(() => {
  fetchNotifications()
})

watch(open, (value) => {
  if (value) fetchNotifications()
})

async function onOpenNotification(id: string, readAt: string | null) {
  if (!readAt) await markRead(id)
}
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button variant="ghost" size="icon" class="relative" :aria-label="$t('notificationBell.label')">
        <Bell class="size-4" />
        <span
          v-if="unreadCount > 0"
          class="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground"
        >
          {{ unreadCount > 99 ? '99+' : unreadCount }}
        </span>
      </Button>
    </PopoverTrigger>
    <PopoverContent align="end" class="w-80 p-0">
      <div class="flex items-center justify-between border-b px-4 py-3">
        <h4 class="text-sm font-semibold">{{ $t('notificationBell.title') }}</h4>
        <Button
          v-if="unreadCount > 0"
          variant="ghost"
          size="sm"
          class="h-auto px-2 py-1 text-xs"
          :disabled="loading"
          @click="markAllRead"
        >
          <CheckCheck class="mr-1 size-3" />
          {{ $t('notificationBell.markAllRead') }}
        </Button>
      </div>

      <div v-if="loading && notifications.length === 0" class="flex items-center justify-center py-8">
        <p class="text-sm text-muted-foreground">{{ $t('notificationBell.loading') }}</p>
      </div>

      <div v-else-if="notifications.length === 0" class="flex flex-col items-center justify-center gap-2 py-10">
        <Bell class="size-8 text-muted-foreground opacity-40" />
        <p class="text-sm text-muted-foreground">{{ $t('notificationBell.empty') }}</p>
      </div>

      <ul v-else class="max-h-96 divide-y overflow-y-auto">
        <li v-for="notification in notifications" :key="notification.id">
          <button
            type="button"
            class="flex w-full cursor-pointer flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-muted/50"
            @click="onOpenNotification(notification.id, notification.readAt)"
          >
            <span class="flex items-start justify-between gap-2">
              <span class="text-sm leading-tight font-medium">{{ notification.title }}</span>
              <span class="flex shrink-0 items-center gap-1.5">
                <span class="text-xs text-muted-foreground">{{ relativeTime(notification.createdAt, locale) }}</span>
                <span
                  v-if="!notification.readAt"
                  class="size-1.5 rounded-full bg-primary"
                  :aria-label="$t('notificationBell.unread')"
                />
              </span>
            </span>
            <span class="line-clamp-2 text-xs text-muted-foreground">{{ notification.body }}</span>
          </button>
        </li>
      </ul>
    </PopoverContent>
  </Popover>
</template>
