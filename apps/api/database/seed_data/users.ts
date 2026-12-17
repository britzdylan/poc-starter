import { DateTime } from 'luxon'
import User from '#models/user'
import { DEMO_PASSWORD } from '#database/seed_data/credentials'

type DemoAccount = { email: string; firstName: string; lastName: string }

export async function upsertDemoUser(account: DemoAccount) {
  const user = await User.firstOrNew({ email: account.email }, { authMethod: 'email' })
  user.merge({
    firstName: account.firstName,
    lastName: account.lastName,
    password: DEMO_PASSWORD,
    emailVerifiedAt: user.emailVerifiedAt ?? DateTime.now(),
    emailVerificationToken: null,
  })
  await user.save()
  return user
}
