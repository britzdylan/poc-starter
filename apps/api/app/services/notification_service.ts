import logger from '@adonisjs/core/services/logger'
import { createPreferenceAwareNotificationService } from '#adapters/notification'
import { emailPreferences, notificationRegistry } from '#notifications/registry'

const onWarn = (message: string) => logger.warn(message)
const onError = (channel: string, type: string, error: unknown) =>
  logger.error({ err: error, channel, type }, 'Notification channel failed')

export default createPreferenceAwareNotificationService(notificationRegistry, emailPreferences, {
  onWarn,
  onError,
})
