import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import drive from '@adonisjs/drive/services/main'
import mail from '@adonisjs/mail/services/main'
import app from '@adonisjs/core/services/app'
import { ROUTE_MAP } from '@poc/constants'
import { responseCodes } from '#codes/response_codes'
import { UserFactory } from '#database/factories/user_factory'
import AppNotification from '#models/app_notification'
import User from '#models/user'

const api = (path: string) => `/api${path}`
const fixture = (name: string) => app.makePath('tests/fixtures', name)

async function waitForNotification(userId: number, type: string) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const row = await AppNotification.query().where('userId', userId).where('type', type).first()
    if (row) return row
    await new Promise((resolve) => setTimeout(resolve, 25))
  }
  return null
}

test.group('Account avatar', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())
  group.each.setup(() => {
    drive.fake()
    return () => drive.restore()
  })

  test('uploads an avatar and stores its key', async ({ client, assert }) => {
    const user = await UserFactory.create()

    const response = await client
      .post(api(ROUTE_MAP.Avatar))
      .file('avatar', fixture('avatar.png'))
      .loginAs(user)

    response.assertStatus(responseCodes.AVATAR_UPDATED.status)
    response.assertBodyContains({ message: responseCodes.AVATAR_UPDATED.code })
    const key = response.body().data.avatarKey as string
    assert.match(key, new RegExp(`^avatars/${user.id}/.+\\.png$`))
    assert.isTrue(await drive.use().exists(key))
  })

  test('replacing an avatar deletes the old file', async ({ client, assert }) => {
    const user = await UserFactory.create()
    const first = await client
      .post(api(ROUTE_MAP.Avatar))
      .file('avatar', fixture('avatar.png'))
      .loginAs(user)
    const oldKey = first.body().data.avatarKey as string

    const second = await client
      .post(api(ROUTE_MAP.Avatar))
      .file('avatar', fixture('avatar.png'))
      .loginAs(user)

    second.assertStatus(responseCodes.AVATAR_UPDATED.status)
    assert.notEqual(second.body().data.avatarKey, oldKey)
    assert.isFalse(await drive.use().exists(oldKey))
  })

  test('removes the avatar', async ({ client, assert }) => {
    const user = await UserFactory.create()
    const upload = await client
      .post(api(ROUTE_MAP.Avatar))
      .file('avatar', fixture('avatar.png'))
      .loginAs(user)
    const key = upload.body().data.avatarKey as string

    const response = await client.delete(api(ROUTE_MAP.Avatar)).loginAs(user)

    response.assertStatus(responseCodes.AVATAR_REMOVED.status)
    assert.isNull(response.body().data.avatarKey)
    assert.isFalse(await drive.use().exists(key))
  })

  test('rejects files that are not images', async ({ client }) => {
    const user = await UserFactory.create()

    const response = await client
      .post(api(ROUTE_MAP.Avatar))
      .file('avatar', fixture('avatar.txt'))
      .loginAs(user)

    response.assertStatus(422)
  })

  test('ignores an avatar key sent to the profile endpoint', async ({ client, assert }) => {
    const user = await UserFactory.create()

    await client
      .patch(api(ROUTE_MAP.Profile))
      .json({ firstName: 'Ann', avatarKey: '../secret.txt' })
      .loginAs(user)

    await user.refresh()
    assert.equal(user.firstName, 'Ann')
    assert.isNull(user.avatarKey)
  })
})

test.group('Account inbox', (group) => {
  group.each.setup(() => testUtils.db().wrapInGlobalTransaction())
  group.each.setup(() => {
    mail.fake()
    return () => mail.restore()
  })

  test('activating an account puts a welcome message in the inbox', async ({ client, assert }) => {
    await client.post(api(ROUTE_MAP.Register)).json({
      email: 'inbox@poc.test',
      password: 'Password123!',
      password_confirmation: 'Password123!',
    })
    const registered = await User.findByOrFail('email', 'inbox@poc.test')

    await client
      .post(api(ROUTE_MAP.ActivateAccount))
      .json({ token: registered.emailVerificationToken })
    assert.isNotNull(await waitForNotification(registered.id, 'welcome'))

    const inbox = await client.get(api(ROUTE_MAP.InboxNotifications)).loginAs(registered)

    inbox.assertStatus(responseCodes.INBOX_FETCHED.status)
    assert.equal(inbox.body().data.unreadCount, 1)
    assert.equal(inbox.body().data.notifications[0].type, 'welcome')
  })

  test('marks a notification and then all notifications read', async ({ client, assert }) => {
    const user = await UserFactory.create()
    const first = await AppNotification.create({
      userId: user.id,
      type: 'welcome',
      title: 'Hi',
      body: 'One',
    })
    await AppNotification.create({ userId: user.id, type: 'welcome', title: 'Hi', body: 'Two' })

    const one = await client
      .patch(api(ROUTE_MAP.InboxNotification.replace(':id', String(first.id))))
      .loginAs(user)
    one.assertStatus(responseCodes.INBOX_MARKED_READ.status)

    const all = await client.post(api(ROUTE_MAP.InboxNotificationsReadAll)).loginAs(user)
    all.assertStatus(responseCodes.INBOX_MARKED_ALL_READ.status)

    const inbox = await client.get(api(ROUTE_MAP.InboxNotifications)).loginAs(user)
    assert.equal(inbox.body().data.unreadCount, 0)
  })
})
