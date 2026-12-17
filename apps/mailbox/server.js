import { createServer } from 'node:http'
import { SMTPServer } from 'smtp-server'
import { simpleParser } from 'mailparser'

const smtpPort = Number(process.env.MAILBOX_SMTP_PORT ?? 1025)
const webPort = Number(process.env.MAILBOX_WEB_PORT ?? 8025)
const messages = []

const smtp = new SMTPServer({
  authOptional: true,
  disabledCommands: ['STARTTLS'],
  onData(stream, _session, callback) {
    simpleParser(stream)
      .then((mail) => {
        const message = {
          id: messages.length + 1,
          to: mail.to?.text ?? '',
          from: mail.from?.text ?? '',
          subject: mail.subject ?? '',
          text: mail.text ?? '',
          html: mail.html || '',
          date: new Date().toISOString(),
        }
        messages.unshift(message)
        const links = message.text.match(/https?:\/\/\S+/g) ?? []
        console.log(`[mailbox] ${message.to} | ${message.subject}${links.length ? `\n  ${links.join('\n  ')}` : ''}`)
        callback()
      })
      .catch(callback)
  },
})

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

const web = createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${webPort}`)
  if (url.pathname === '/api/messages') {
    const to = url.searchParams.get('to')
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify(to ? messages.filter((m) => m.to.includes(to)) : messages))
    return
  }
  const match = url.pathname.match(/^\/messages\/(\d+)$/)
  if (match) {
    const message = messages.find((m) => m.id === Number(match[1]))
    res.setHeader('content-type', 'text/html')
    res.end(message ? message.html || `<pre>${escapeHtml(message.text)}</pre>` : 'Not found')
    return
  }
  const rows = messages
    .map((m) => `<tr><td>${escapeHtml(m.date)}</td><td>${escapeHtml(m.to)}</td><td><a href="/messages/${m.id}">${escapeHtml(m.subject)}</a></td></tr>`)
    .join('')
  res.setHeader('content-type', 'text/html')
  res.end(`<!doctype html><title>Mailbox</title><body style="font-family:sans-serif"><h1>Mailbox</h1><table cellpadding="6"><tr><th>Date</th><th>To</th><th>Subject</th></tr>${rows}</table></body>`)
})

smtp.listen(smtpPort, () => console.log(`[mailbox] SMTP on ${smtpPort}`))
web.listen(webPort, () => console.log(`[mailbox] inbox at http://localhost:${webPort}`))
