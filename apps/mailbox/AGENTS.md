# Mailbox (local email catcher)

A development-only fake for email. It is what "external services use a local fake" looks like in this repo: the API sends real SMTP, and this process catches it instead of a provider. Never deploy it.

```bash
npm run dev     # SMTP on 1025, inbox UI on http://localhost:8025
```

## Architecture

```
 apps/api  @adonisjs/mail (SMTP_HOST=localhost, SMTP_PORT=1025)
   │  SMTP, no auth, no TLS
   ▼
 apps/mailbox/server.js
   ├─ smtp-server + mailparser   parse each message, keep it in memory, log recipient, subject and links
   └─ node:http on 8025
        GET /                    HTML table of messages, newest first
        GET /messages/:id        one message rendered (HTML body, else text)
        GET /api/messages?to=    JSON list, filtered by recipient substring
```

- **In memory only.** Messages are lost on restart. There is no database and no delete endpoint.
- **Single file**, plain Node ESM (`server.js`), no build step and no TypeScript. Ports come from `MAILBOX_SMTP_PORT` and `MAILBOX_WEB_PORT`.
- The console log prints every link in a message, so activation, reset and confirm-email links can be followed from the `npm run dev` output.

## Using it

- In the browser: open http://localhost:8025 after signing up to find the activation link.
- In end-to-end scripts: poll `GET http://localhost:8025/api/messages?to=<email>` and read the newest message's `text` for the link.
- API tests do not use it: they run with the mail fake (`mail.fake()`), so they pass without the mailbox running.

## Changing it

Keep it a minimal fake. Add a field or a filter when a POC's tests or demo need one; do not grow it into a mail client. A POC that needs another external service gets a similar small fake in its own `apps/<service>` folder (or a provider's test mode), selected by env vars in the API.
