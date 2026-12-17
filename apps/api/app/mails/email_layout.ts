import env from '#start/env'

export type EmailContent = {
  greeting: string
  lines: string[]
  action?: { label: string; url: string }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

export function renderHtml(content: EmailContent): string {
  const paragraphs = content.lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('')
  const button = content.action
    ? `<p><a href="${escapeHtml(content.action.url)}" style="display:inline-block;padding:10px 16px;background:#111827;color:#ffffff;border-radius:6px;text-decoration:none">${escapeHtml(content.action.label)}</a></p><p style="color:#6b7280;font-size:12px">${escapeHtml(content.action.url)}</p>`
    : ''
  return `<!doctype html><html><body style="font-family:system-ui,sans-serif;color:#111827;line-height:1.5"><p>${escapeHtml(content.greeting)}</p>${paragraphs}${button}<p>${escapeHtml(env.get('APP_NAME'))}</p></body></html>`
}

export function renderText(content: EmailContent): string {
  const action = content.action ? [`${content.action.label}: ${content.action.url}`] : []
  return [content.greeting, ...content.lines, ...action, env.get('APP_NAME')].join('\n\n')
}

export function greetingFor(name: string | null): string {
  return name ? `Hi ${name},` : 'Hi,'
}
