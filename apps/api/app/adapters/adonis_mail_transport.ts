import mail from '@adonisjs/mail/services/main'
import type { MailTransport } from '#modules/notification/contracts/index'

export class AdonisMailTransport implements MailTransport {
  async sendLater(message: unknown): Promise<void> {
    await mail.sendLater(message as Parameters<typeof mail.sendLater>[0])
  }
}
