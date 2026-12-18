import type { BaseMail } from '@adonisjs/mail'
import type { AppNotificationData } from '#modules/notification/contracts/index'
import ContentMail from '#mails/content_mail'
import { greetingFor } from '#mails/email_layout'
import env from '#start/env'

export interface NotificationDefinition {
  email?: (payload: Record<string, any>) => BaseMail
  app?: (payload: Record<string, any>) => AppNotificationData
}

export type NotificationType =
  | 'verify_email'
  | 'reset_password'
  | 'password_changed'
  | 'confirm_email_change'
  | 'email_changed'
  | 'account_closed'
  | 'welcome'

export const emailPreferences: Record<NotificationType, string | null> = {
  verify_email: null,
  reset_password: null,
  password_changed: null,
  confirm_email_change: null,
  email_changed: null,
  account_closed: null,
  welcome: null,
}

const appName = () => env.get('APP_NAME')

export const notificationRegistry: Record<NotificationType, NotificationDefinition> = {
  verify_email: {
    email: (p) =>
      new ContentMail(p.user.email, `Verify your ${appName()} email`, {
        greeting: greetingFor(p.user.name),
        lines: [`Confirm your email address to start using ${appName()}.`],
        action: { label: 'Verify email', url: p.verificationUrl },
      }),
  },

  reset_password: {
    email: (p) =>
      new ContentMail(p.user.email, `Reset your ${appName()} password`, {
        greeting: greetingFor(p.user.name),
        lines: ['Someone asked to reset your password. If it was not you, ignore this email.'],
        action: { label: 'Reset password', url: p.resetUrl },
      }),
  },

  password_changed: {
    email: (p) =>
      new ContentMail(p.user.email, `Your ${appName()} password was changed`, {
        greeting: greetingFor(p.user.name),
        lines: ['Your password was just changed. If it was not you, reset it now.'],
      }),
    app: (p) => ({
      userId: p.userId,
      type: 'password_changed',
      title: 'Password changed',
      body: 'Your password was just changed. If it was not you, reset it now.',
    }),
  },

  confirm_email_change: {
    email: (p) =>
      new ContentMail(p.newEmail, `Confirm your new ${appName()} email`, {
        greeting: greetingFor(p.name),
        lines: ['Confirm this address to make it the email on your account.'],
        action: { label: 'Confirm email', url: p.confirmUrl },
      }),
  },

  email_changed: {
    app: (p) => ({
      userId: p.userId,
      type: 'email_changed',
      title: 'Email address changed',
      body: `Your account now uses ${p.email}.`,
    }),
  },

  welcome: {
    app: (p) => ({
      userId: p.userId,
      type: 'welcome',
      title: `Welcome to ${appName()}`,
      body: 'Your account is active. Notifications about your account will show up here.',
    }),
  },

  account_closed: {
    email: (p) =>
      new ContentMail(p.email, `Your ${appName()} account was deleted`, {
        greeting: greetingFor(p.name),
        lines: ['Your account and its data were deleted.'],
      }),
  },
}
