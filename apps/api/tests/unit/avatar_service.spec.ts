import { test } from '@japa/runner'
import { AvatarService, avatarKeyFor, type ProfileUpdater } from '#services/avatar_service'
import type { User } from '#modules/contracts/index'

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: 7,
    email: 'ann@poc.test',
    pendingEmail: null,
    authMethod: 'email',
    firstName: 'Ann',
    lastName: 'Lee',
    avatarKey: null,
    emailVerifiedAt: new Date(),
    emailVerificationToken: null,
    ...overrides,
  } as User
}

function makeProfiles() {
  const calls: { userId: number; avatarKey: string | null | undefined }[] = []
  const profiles: ProfileUpdater = {
    updateProfile: async (userId, data) => {
      calls.push({ userId, avatarKey: data.avatarKey })
      return makeUser({ id: userId, avatarKey: data.avatarKey ?? null })
    },
  }
  return { profiles, calls }
}

test.group('AvatarService - replace', () => {
  test('moves the upload under the user folder and saves its key', async ({ assert }) => {
    const { profiles, calls } = makeProfiles()
    const moved: string[] = []
    const service = new AvatarService(profiles)

    const result = await service.replace(7, {
      extname: 'png',
      moveToDisk: async (key) => moved.push(key),
    })

    assert.lengthOf(moved, 1)
    assert.match(moved[0], /^avatars\/7\/.+\.png$/)
    assert.deepEqual(calls, [{ userId: 7, avatarKey: moved[0] }])
    assert.equal(result.message, 'M_AVATAR_UPDATED')
  })
})

test.group('AvatarService - remove', () => {
  test('clears the avatar key', async ({ assert }) => {
    const { profiles, calls } = makeProfiles()

    const result = await new AvatarService(profiles).remove(7)

    assert.deepEqual(calls, [{ userId: 7, avatarKey: null }])
    assert.equal(result.message, 'M_AVATAR_REMOVED')
  })
})

test.group('avatarKeyFor', () => {
  test('gives every upload a new key', ({ assert }) => {
    assert.notEqual(avatarKeyFor(1, 'png'), avatarKeyFor(1, 'png'))
  })
})
