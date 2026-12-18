import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { accountLimiter, authLimiter } from '#start/limiter'
import { controllers } from '#generated/controllers'
import { ROUTE_MAP } from '@poc/constants'

router
  .post(`/api${ROUTE_MAP.ConfirmEmailChange}`, [controllers.Accounts, 'confirmEmailChange'])
  .as('account.email.confirm')
  .use(authLimiter)

router
  .group(() => {
    router.patch(ROUTE_MAP.Profile, [controllers.Accounts, 'updateProfile']).as('profile.update')
    router.post(ROUTE_MAP.Avatar, [controllers.Accounts, 'uploadAvatar']).as('avatar.upload')
    router.delete(ROUTE_MAP.Avatar, [controllers.Accounts, 'removeAvatar']).as('avatar.remove')
    router.post(ROUTE_MAP.ReplaceEmail, [controllers.Accounts, 'replaceEmail']).as('email.replace')
    router
      .post(ROUTE_MAP.ReplacePassword, [controllers.Accounts, 'replacePassword'])
      .as('password.replace')
    router
      .get(ROUTE_MAP.Notifications, [controllers.Accounts, 'getNotifications'])
      .as('notifications.show')
    router
      .put(ROUTE_MAP.Notifications, [controllers.Accounts, 'updateNotifications'])
      .as('notifications.update')
    router.delete(ROUTE_MAP.DeleteAccount, [controllers.Accounts, 'deleteAccount']).as('delete')
    router
      .get(ROUTE_MAP.InboxNotifications, [controllers.Accounts, 'getInboxNotifications'])
      .as('inbox.index')
    router
      .post(ROUTE_MAP.InboxNotificationsReadAll, [controllers.Accounts, 'markAllNotificationsRead'])
      .as('inbox.readAll')
    router
      .patch(ROUTE_MAP.InboxNotification, [controllers.Accounts, 'markNotificationRead'])
      .as('inbox.read')
  })
  .prefix('api')
  .as('account')
  .use([middleware.auth(), accountLimiter])
