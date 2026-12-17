import type { HttpContext } from '@adonisjs/core/http'
import { WebSession } from '#adapters/auth'
import AuthService from '#services/auth_service'
import { responseCodes } from '#codes/response_codes'
import { toPublicUser } from '#modules/contracts/index'
import {
  loginValidator,
  registerValidator,
  activateValidator,
  requestPasswordResetValidator,
  updatePasswordValidator,
  validatePasswordResetValidator,
  resendActivationValidator,
} from '#validators/auth'

export default class AuthController {
  async register(ctx: HttpContext) {
    const data = await ctx.request.validateUsing(registerValidator)
    const user = await AuthService.registerUser(data)
    return ctx.response.status(responseCodes.AUTH_REGISTER.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.AUTH_REGISTER.code,
        data: toPublicUser(user),
      })
    )
  }

  async login(ctx: HttpContext) {
    const credentials = await ctx.request.validateUsing(loginValidator)
    const { user } = await AuthService.loginByEmail(credentials, new WebSession(ctx.auth))
    return ctx.response.status(responseCodes.AUTH_LOGIN.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.AUTH_LOGIN.code,
        data: toPublicUser(user),
      })
    )
  }

  async logout(ctx: HttpContext) {
    await AuthService.logout(new WebSession(ctx.auth))
    return ctx.response
      .status(responseCodes.AUTH_LOGOUT.status)
      .json(
        await ctx.respond({ success: true, message: responseCodes.AUTH_LOGOUT.code, data: null })
      )
  }

  async activate(ctx: HttpContext) {
    const { token } = await ctx.request.validateUsing(activateValidator)
    const user = await AuthService.activateUserAccount(token)
    return ctx.response.status(responseCodes.AUTH_ACTIVATE_ACCOUNT.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.AUTH_ACTIVATE_ACCOUNT.code,
        data: toPublicUser(user),
      })
    )
  }

  async sendAccountActivationEmail(ctx: HttpContext) {
    const { email } = await ctx.request.validateUsing(resendActivationValidator)
    await AuthService.requestVerificationEmail(email)
    return ctx.response.status(responseCodes.AUTH_ACTIVATE_ACCOUNT_REQUEST.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.AUTH_ACTIVATE_ACCOUNT_REQUEST.code,
        data: null,
      })
    )
  }

  async requestPasswordReset(ctx: HttpContext) {
    const { email } = await ctx.request.validateUsing(requestPasswordResetValidator)
    await AuthService.requestPasswordReset(email)
    return ctx.response.status(responseCodes.AUTH_RESET_PASSWORD_REQUEST.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.AUTH_RESET_PASSWORD_REQUEST.code,
        data: null,
      })
    )
  }

  async validatePasswordReset(ctx: HttpContext) {
    const { token } = await ctx.request.validateUsing(validatePasswordResetValidator)
    const reset = await AuthService.validatePasswordResetToken(token)
    return ctx.response.status(responseCodes.AUTH_VALIDATE_PASSWORD_RESET.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.AUTH_VALIDATE_PASSWORD_RESET.code,
        data: reset,
      })
    )
  }

  async updatePassword(ctx: HttpContext) {
    const data = await ctx.request.validateUsing(updatePasswordValidator)
    await AuthService.updatePassword(data)
    return ctx.response.status(responseCodes.AUTH_UPDATE_PASSWORD.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.AUTH_UPDATE_PASSWORD.code,
        data: null,
      })
    )
  }
}
