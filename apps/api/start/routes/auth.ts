import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { authLimiter, emailTargetLimiter } from '#start/limiter'
import { controllers } from '#generated/controllers'
import { ROUTE_MAP } from '@poc/constants'

router
  .group(() => {
    router.post(ROUTE_MAP.Register, [controllers.Auth, 'register']).as('register').use(authLimiter)
    router.post(ROUTE_MAP.Login, [controllers.Auth, 'login']).as('login').use(authLimiter)
    router
      .delete(ROUTE_MAP.Logout, [controllers.Auth, 'logout'])
      .as('logout')
      .use(middleware.auth())
    router
      .post(ROUTE_MAP.ActivateAccount, [controllers.Auth, 'activate'])
      .as('activate')
      .use(authLimiter)
    router
      .post(ROUTE_MAP.ActivateAccountRequest, [controllers.Auth, 'sendAccountActivationEmail'])
      .as('activate.request')
      .use([authLimiter, emailTargetLimiter])
    router
      .post(ROUTE_MAP.ResetPasswordRequest, [controllers.Auth, 'requestPasswordReset'])
      .as('password.forgot')
      .use([authLimiter, emailTargetLimiter])
    router
      .post(ROUTE_MAP.ValidatePasswordReset, [controllers.Auth, 'validatePasswordReset'])
      .as('password.validate')
      .use(authLimiter)
    router
      .post(ROUTE_MAP.UpdatePassword, [controllers.Auth, 'updatePassword'])
      .as('password.reset')
      .use(authLimiter)
    router
      .get(ROUTE_MAP.AuthenticatedUser, [controllers.Accounts, 'getAuthenticatedUser'])
      .as('me')
      .use(middleware.auth())
  })
  .prefix('api')
  .as('auth')
