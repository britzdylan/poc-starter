import mail from '@adonisjs/mail/services/main'
import logger from '@adonisjs/core/services/logger'
import { createTrackedMessenger } from '#modules/notification/delivery'
import type { MailDeliveryTracker } from '#modules/notification/contracts/index'

const tracker: MailDeliveryTracker = {
  async sent(ref) {
    logger.info({ ref }, 'Email sent')
  },
  async failed(ref, error) {
    logger.error({ ref, error }, 'Email failed after all attempts')
  },
}

mail.setMessenger((mailer) =>
  createTrackedMessenger(mailer, tracker, {
    attempts: 3,
    onError: (err, ref) => logger.error({ err, ref }, 'Email delivery error'),
  })
)
