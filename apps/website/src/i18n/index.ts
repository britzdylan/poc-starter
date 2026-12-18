import en from './locales/en.json'

export const defaultLocale = 'en'

const messages = { en } as const

export type Locale = keyof typeof messages

type Leaves<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown>
    ? Leaves<T[K], `${Prefix}${K}.`>
    : `${Prefix}${K}`
}[keyof T & string]

export type MessageKey = Leaves<typeof en>

export function isLocale(value: string | undefined): value is Locale {
  return value !== undefined && value in messages
}

export function useTranslations(locale: string | undefined) {
  const dictionary = messages[isLocale(locale) ? locale : defaultLocale]
  return function t(key: MessageKey, params: Record<string, string | number> = {}): string {
    const value = key
      .split('.')
      .reduce<unknown>(
        (node, part) => (node as Record<string, unknown> | undefined)?.[part],
        dictionary
      )
    if (typeof value !== 'string') return key
    return value.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in params ? String(params[name]) : match
    )
  }
}
