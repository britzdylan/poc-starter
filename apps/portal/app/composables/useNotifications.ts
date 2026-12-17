import type {
  ApiResponse,
  ApiResult,
  IInboxNotification,
  InboxNotificationsResponse,
} from '@poc/types'
import { ROUTE_MAP, fillPath } from '@poc/constants'
import { fetchCatchHandler, toSuccessResult } from './useApi'

export function useNotifications() {
  const api = useApi()

  const notifications = useState<IInboxNotification[]>('inbox-notifications', () => [])
  const unreadCount = useState<number>('inbox-unread-count', () => 0)
  const loading = useState('inbox-loading', () => false)

  async function fetchNotifications(): Promise<ApiResult<InboxNotificationsResponse>> {
    loading.value = true
    try {
      const response = await api.get<ApiResponse<InboxNotificationsResponse>>(ROUTE_MAP.InboxNotifications)
      notifications.value = response.data?.notifications ?? []
      unreadCount.value = response.data?.unreadCount ?? 0
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    } finally {
      loading.value = false
    }
  }

  async function markRead(id: string): Promise<ApiResult<IInboxNotification>> {
    try {
      const url = fillPath(ROUTE_MAP.InboxNotification, { id })
      const response = await api.patch<ApiResponse<IInboxNotification>>(url)
      const index = notifications.value.findIndex((n) => n.id === id)
      if (index !== -1 && response.data) {
        notifications.value[index] = response.data
        unreadCount.value = notifications.value.filter((n) => n.readAt === null).length
      }
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    }
  }

  async function markAllRead(): Promise<ApiResult<null>> {
    try {
      const response = await api.post<ApiResponse<null>>(ROUTE_MAP.InboxNotificationsReadAll)
      const now = new Date().toISOString()
      notifications.value = notifications.value.map((n) => ({ ...n, readAt: n.readAt ?? now }))
      unreadCount.value = 0
      return toSuccessResult(response)
    } catch (error) {
      return fetchCatchHandler(error)
    }
  }

  return {
    notifications: readonly(notifications),
    unreadCount: readonly(unreadCount),
    loading: readonly(loading),
    fetchNotifications,
    markRead,
    markAllRead,
  }
}
