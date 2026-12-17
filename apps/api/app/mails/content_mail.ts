import { BaseMail } from '@adonisjs/mail'
import { renderHtml, renderText, type EmailContent } from '#mails/email_layout'

export default class ContentMail extends BaseMail {
  constructor(
    private to: string,
    public subject: string,
    private content: EmailContent
  ) {
    super()
  }

  prepare() {
    this.message.to(this.to).html(renderHtml(this.content)).text(renderText(this.content))
  }
}
