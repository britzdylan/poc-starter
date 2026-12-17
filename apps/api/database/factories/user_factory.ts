import factory from '@adonisjs/lucid/factories'
import { DateTime } from 'luxon'
import User from '#models/user'
import { DEMO_PASSWORD } from '#database/seed_data/credentials'

export const UserFactory = factory
  .define(User, ({ faker }) => ({
    email: `user_${faker.string.alphanumeric(12).toLowerCase()}@example.com`,
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    authMethod: 'email' as const,
    password: DEMO_PASSWORD,
    emailVerifiedAt: DateTime.now(),
    emailVerificationToken: null,
  }))
  .state('unverified', (user) => {
    user.emailVerifiedAt = null
  })
  .build()
