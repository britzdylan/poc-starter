import env from '#start/env'
import { PAGE_MAP, fillPath } from '@poc/constants'

export function portalUrl(page: keyof typeof PAGE_MAP, params: Record<string, string> = {}) {
  return `${env.get('PORTAL_URL')}${fillPath(PAGE_MAP[page], params)}`
}
