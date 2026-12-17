import type { HttpContext } from '@adonisjs/core/http'
import UserModel from '#models/user'
import type { User } from '#modules/contracts/index'
import type { SessionManager, SessionResult } from '#modules/auth/contracts/index'

export class WebSession implements SessionManager {
  constructor(private auth: HttpContext['auth']) {}

  async login(user: User): Promise<SessionResult> {
    const model = await UserModel.findOrFail(user.id)
    await this.auth.use('web').login(model)
    return {}
  }

  async logout(): Promise<void> {
    await this.auth.use('web').logout()
  }
}
