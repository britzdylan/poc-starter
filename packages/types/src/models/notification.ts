export interface IInboxNotification {
  id: string
  userId: number
  type: string
  title: string
  body: string
  data?: Record<string, unknown>
  readAt: string | null
  createdAt: string
}

export interface InboxNotificationsResponse {
  notifications: IInboxNotification[]
  unreadCount: number
}
