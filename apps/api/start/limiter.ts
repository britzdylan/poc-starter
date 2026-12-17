import app from '@adonisjs/core/services/app'
import limiter from '@adonisjs/limiter/services/main'
import type { HttpContext } from '@adonisjs/core/http'

export const authLimiter = limiter.define('auth', () => {
  if (app.inTest) return limiter.noLimit()
  return limiter.allowRequests(5).every('1 minute')
})

export const accountLimiter = limiter.define('account', (ctx) => {
  if (app.inTest) return limiter.noLimit()
  return limiter.allowRequests(60).every('1 minute').usingKey(userOrIpKey('account', ctx))
})

export const emailTargetLimiter = limiter.define('email_target', (ctx) => {
  if (app.inTest) return limiter.noLimit()
  const target = String(ctx.params.email ?? ctx.request.input('email', 'unknown'))
    .trim()
    .toLowerCase()
  return limiter.allowRequests(3).every('15 minutes').usingKey(`email_target|${target}`)
})

export function perResourceLimiter(name: string, param: string, requestsPerMinute: number) {
  return limiter.define(name, (ctx) => {
    if (app.inTest) return limiter.noLimit()
    const resource = String(ctx.params[param] ?? 'unknown')
    return limiter
      .allowRequests(requestsPerMinute)
      .every('1 minute')
      .usingKey(`${name}|${resource}|${ctx.request.ip()}`)
  })
}

function userOrIpKey(name: string, ctx: HttpContext): string {
  const userId = (ctx as { auth?: { user?: { id?: unknown } } }).auth?.user?.id
  return userId ? `${name}|user_${userId}` : `${name}|ip_${ctx.request.ip()}`
}
