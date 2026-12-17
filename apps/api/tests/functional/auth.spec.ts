import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import mail from '@adonisjs/mail/services/main'
import { ROUTE_MAP } from '@poc/constants'
import { responseCodes } from '#codes/response_codes'
import { exceptions } from '#constants/exceptions'
import { UserFactory } from '#database/factories/user_factory'
import { DEMO_PASSWORD } from '#database/seed_data/credentials'
import User from '#models/user'

const api = (path: string) => `/api${path}`

test.group('Auth', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())
  group.each.setup(() => {
    mail.fake()
    return () => mail.restore()
  })

  test('registers a user and sends no password back', async ({ client, assert }) => {
    const response = await client.post(api(ROUTE_MAP.Register)).json({
      email: 'new@poc.test',
      password: DEMO_PASSWORD,
      password_confirmation: DEMO_PASSWORD,
      firstName: 'New',
      lastName: 'User',
    })

    response.assertStatus(responseCodes.AUTH_REGISTER.status)
    response.assertBodyContains({ success: true, message: responseCodes.AUTH_REGISTER.code })
    assert.notProperty(response.body().data, 'password')
    assert.notProperty(response.body().data, 'emailVerificationToken')
  })

  test('activates an account with the emailed token', async ({ client }) => {
    const user = await UserFactory.apply('unverified').create()
    user.generateVerificationToken()
    await user.save()

    const response = await client
      .post(api(ROUTE_MAP.ActivateAccount))
      .json({ token: user.emailVerificationToken })

    response.assertStatus(responseCodes.AUTH_ACTIVATE_ACCOUNT.status)
    response.assertBodyContains({ message: responseCodes.AUTH_ACTIVATE_ACCOUNT.code })
  })

  test('logs in with a session cookie and reads the current user', async ({ client, assert }) => {
    const user = await UserFactory.create()

    const login = await client
      .post(api(ROUTE_MAP.Login))
      .json({ email: user.email, password: DEMO_PASSWORD })

    login.assertStatus(responseCodes.AUTH_LOGIN.status)
    assert.notProperty(login.body().data, 'token')
    assert.exists(login.cookie('adonis-session'))

    const me = await client.get(api(ROUTE_MAP.AuthenticatedUser)).loginAs(user)
    me.assertStatus(responseCodes.USER_SHOW.status)
    me.assertBodyContains({ data: { email: user.email } })
  })

  test('refuses the current user without a session', async ({ client }) => {
    const response = await client.get(api(ROUTE_MAP.AuthenticatedUser))

    response.assertStatus(exceptions.UNAUTHENTICATED.status)
  })

  test('logs out', async ({ client }) => {
    const user = await UserFactory.create()

    const response = await client.delete(api(ROUTE_MAP.Logout)).loginAs(user)

    response.assertStatus(responseCodes.AUTH_LOGOUT.status)
  })

  test('updates the profile of the signed-in user', async ({ client, assert }) => {
    const user = await UserFactory.create()

    const response = await client
      .patch(api(ROUTE_MAP.Profile))
      .json({ firstName: 'Changed' })
      .loginAs(user)

    response.assertStatus(responseCodes.PROFILE_UPDATED.status)
    const saved = await User.findOrFail(user.id)
    assert.equal(saved.firstName, 'Changed')
  })

  test('updates email preferences', async ({ client }) => {
    const user = await UserFactory.create()

    const response = await client
      .put(api(ROUTE_MAP.Notifications))
      .json({ emailMarketing: true })
      .loginAs(user)

    response.assertStatus(responseCodes.NOTIFICATIONS_UPDATED.status)
    response.assertBodyContains({ data: { emailMarketing: true } })
  })
})
