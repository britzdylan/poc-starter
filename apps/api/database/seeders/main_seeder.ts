import { BaseSeeder } from '@adonisjs/lucid/seeders'
import { DEMO_ACCOUNTS } from '#database/seed_data/credentials'
import { upsertDemoUser } from '#database/seed_data/users'

export default class MainSeeder extends BaseSeeder {
  async run() {
    for (const account of DEMO_ACCOUNTS) {
      await upsertDemoUser(account)
    }
  }
}
