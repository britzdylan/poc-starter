import emitter from '@adonisjs/core/services/emitter'
import NotificationService from '#services/notification_service'
import { toMailRecipient } from '#modules/notification/recipient'
import { portalUrl } from '#utils/portal_url'
import type { User } from '#modules/contracts/index'

function sendVerification(user: User) {
  if (!user.emailVerificationToken) return
  NotificationService.send('verify_email', ['email'], {
    user: toMailRecipient(user),
    verificationUrl: portalUrl('ActivateAccount', { token: user.emailVerificationToken }),
  })
}

emitter.on('Auth:RegisterUser', sendVerification)
emitter.on('Auth:CreateNewVerificationToken', sendVerification)

emitter.on('Auth:RequestPasswordReset', ({ user, token }) => {
  NotificationService.send('reset_password', ['email'], {
    user: toMailRecipient(user),
    resetUrl: portalUrl('ResetPassword', { token }),
  })
})

emitter.on('Auth:ResetPassword', ({ user }) => {
  NotificationService.send('password_changed', ['email'], { user: toMailRecipient(user) })
})

emitter.on('Account:UpdateUserPassword', (user) => {
  NotificationService.send('password_changed', ['email'], { user: toMailRecipient(user) })
})

emitter.on('Account:UpdateUserEmail', ({ user, newEmail }) => {
  if (!user.emailVerificationToken) return
  NotificationService.send('confirm_email_change', ['email'], {
    newEmail,
    name: toMailRecipient(user).name,
    confirmUrl: portalUrl('ConfirmEmail', { token: user.emailVerificationToken }),
  })
})

emitter.on('Account:Closed', (event) => {
  NotificationService.send('account_closed', ['email'], {
    email: event.email,
    name: toMailRecipient(event).name,
  })
})
