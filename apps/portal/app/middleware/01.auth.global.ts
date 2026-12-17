export default defineNuxtRouteMiddleware(async (to) => {
  const { user, fetchUser } = useAuth()
  const localePath = useLocalePath()
  const isPublic = to.path.includes('/status/') || to.path.includes('/account/confirm-email/')

  if (isPublic) {
    return
  }

  if (!user.value) {
    await fetchUser()
  }

  if (to.path.includes('/auth/')) {
    if (user.value) {
      return navigateTo(localePath('index'))
    }
    return
  }

  if (!user.value) {
    const isHome = to.path === localePath('index')
    return navigateTo(
      localePath({ name: 'auth-login', query: isHome ? undefined : { redirect: to.fullPath } })
    )
  }
})
