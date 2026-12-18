export const ROUTE_MAP = {
  Health: '/health',

  Login: '/auth/login',
  Logout: '/auth/logout',
  Register: '/auth/register',
  ActivateAccount: '/auth/activate',
  ActivateAccountRequest: '/auth/activate/request',
  ResetPasswordRequest: '/auth/password/forgot',
  ValidatePasswordReset: '/auth/password/validate',
  UpdatePassword: '/auth/password/reset',
  AuthenticatedUser: '/auth/me',

  Profile: '/account/profile',
  Avatar: '/account/avatar',
  ReplaceEmail: '/account/email',
  ConfirmEmailChange: '/account/email/confirm',
  ReplacePassword: '/account/password',
  Notifications: '/account/notifications',
  DeleteAccount: '/account',
  InboxNotifications: '/account/inbox',
  InboxNotificationsReadAll: '/account/inbox/read-all',
  InboxNotification: '/account/inbox/:id',
} as const

export type RouteKey = keyof typeof ROUTE_MAP

export const PAGE_MAP = {
  Dashboard: '/',
  Login: '/auth/login',
  ActivateAccount: '/auth/activate/:token',
  ResetPassword: '/auth/reset-password/:token',
  ConfirmEmail: '/account/confirm-email/:token',
} as const

export function fillPath(path: string, params: Record<string, string | number>): string {
  return Object.entries(params).reduce(
    (result, [key, value]) => result.replace(`:${key}`, encodeURIComponent(String(value))),
    path
  )
}
