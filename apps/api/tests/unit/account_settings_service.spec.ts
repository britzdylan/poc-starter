import { test } from '@japa/runner'
import { AccountSettingsService } from '#services/account_settings_service'
import type { UserRepository } from '#repositories/user_repository'
import type User from '#models/user'

function makeUser(overrides: Partial<User> = {}) {
  return {
    emailMarketing: false,
    emailProductUpdates: true,
    emailSecurityAlerts: true,
    emailWeeklyDigest: false,
    ...overrides,
  } as User
}

function makeRepository(user: User): UserRepository {
  return {
    findOrFail: async () => user,
    updatePreferences: async (_userId, changes) => Object.assign(user, changes),
  } as UserRepository
}

test.group('AccountSettingsService - getPreferences', () => {
  test('returns only the email preference flags', async ({ assert }) => {
    const service = new AccountSettingsService(makeRepository(makeUser()))

    const result = await service.getPreferences(1)

    assert.deepEqual(result.data, {
      emailMarketing: false,
      emailProductUpdates: true,
      emailSecurityAlerts: true,
      emailWeeklyDigest: false,
    })
  })
})

test.group('AccountSettingsService - updatePreferences', () => {
  test('returns the saved preferences', async ({ assert }) => {
    const service = new AccountSettingsService(makeRepository(makeUser()))

    const result = await service.updatePreferences(1, { emailMarketing: true })

    assert.isTrue(result.data.emailMarketing)
  })
})
