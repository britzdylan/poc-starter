export function avatarUrl(key: string | null | undefined): string | null {
  if (!key) return null
  return `${useRuntimeConfig().public.uploadsUrl}/${key}`
}
