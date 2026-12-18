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

function sendPasswordChanged(user: User) {
  NotificationService.send('password_changed', ['email', 'app'], {
    userId: user.id,
    user: toMailRecipient(user),
  })
}

emitter.on('Auth:ResetPassword', ({ user }) => sendPasswordChanged(user))
emitter.on('Account:UpdateUserPassword', sendPasswordChanged)

emitter.on('Auth:ActivateUserAccount', (user) => {
  NotificationService.send('welcome', ['app'], { userId: user.id })
})

emitter.on('Account:ConfirmEmailChange', (user) => {
  NotificationService.send('email_changed', ['app'], { userId: user.id, email: user.email })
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
