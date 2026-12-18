import type { HttpContext } from '@adonisjs/core/http'
import AccountService from '#services/account_service'
import AccountSettingsService from '#services/account_settings_service'
import InboxService from '#services/inbox_service'
import AvatarService from '#services/avatar_service'
import { toUser } from '#adapters/map_user'
import { toPublicUser } from '#modules/contracts/index'
import { responseCodes } from '#codes/response_codes'
import {
  updateProfileValidator,
  replaceEmailValidator,
  replacePasswordValidator,
  closeAccountValidator,
  confirmEmailChangeValidator,
  updateNotificationsValidator,
  uploadAvatarValidator,
} from '#validators/account'

export default class AccountsController {
  async getAuthenticatedUser(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    return ctx.response.status(responseCodes.USER_SHOW.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.USER_SHOW.code,
        data: toPublicUser(toUser(user)),
      })
    )
  }

  async updateProfile(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    const data = await ctx.request.validateUsing(updateProfileValidator)
    const updated = await AccountService.updateProfile(user.id, data)
    return ctx.response.status(responseCodes.PROFILE_UPDATED.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.PROFILE_UPDATED.code,
        data: toPublicUser(updated),
      })
    )
  }

  async uploadAvatar(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    const { avatar } = await ctx.request.validateUsing(uploadAvatarValidator)
    return ctx.response
      .status(responseCodes.AVATAR_UPDATED.status)
      .json(await ctx.respond(await AvatarService.replace(user.id, avatar)))
  }

  async removeAvatar(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    return ctx.response
      .status(responseCodes.AVATAR_REMOVED.status)
      .json(await ctx.respond(await AvatarService.remove(user.id)))
  }

  async replaceEmail(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    const data = await ctx.request.validateUsing(replaceEmailValidator)
    const updated = await AccountService.replaceEmail(user.id, data)
    return ctx.response.status(responseCodes.EMAIL_VERIFICATION_SENT.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.EMAIL_VERIFICATION_SENT.code,
        data: toPublicUser(updated),
      })
    )
  }

  async confirmEmailChange(ctx: HttpContext) {
    const { token } = await ctx.request.validateUsing(confirmEmailChangeValidator)
    const user = await AccountService.confirmEmailChange(token)
    return ctx.response.status(responseCodes.EMAIL_CHANGE_CONFIRMED.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.EMAIL_CHANGE_CONFIRMED.code,
        data: toPublicUser(user),
      })
    )
  }

  async replacePassword(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    const data = await ctx.request.validateUsing(replacePasswordValidator)
    await AccountService.replacePassword(user.id, data)
    return ctx.response.status(responseCodes.PASSWORD_UPDATED.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.PASSWORD_UPDATED.code,
        data: null,
      })
    )
  }

  async deleteAccount(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    const { password } = await ctx.request.validateUsing(closeAccountValidator)
    await AccountService.closeAccount(user.id, password)
    await ctx.auth.use('web').logout()
    return ctx.response.status(responseCodes.ACCOUNT_DELETED.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.ACCOUNT_DELETED.code,
        data: null,
      })
    )
  }

  async getNotifications(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    return ctx.response
      .status(responseCodes.NOTIFICATIONS_FETCHED.status)
      .json(await AccountSettingsService.getPreferences(user.id))
  }

  async updateNotifications(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    const data = await ctx.request.validateUsing(updateNotificationsValidator)
    return ctx.response
      .status(responseCodes.NOTIFICATIONS_UPDATED.status)
      .json(await AccountSettingsService.updatePreferences(user.id, data))
  }

  async getInboxNotifications(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    return ctx.response.status(responseCodes.INBOX_FETCHED.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.INBOX_FETCHED.code,
        data: await InboxService.getInbox(user.id),
      })
    )
  }

  async markAllNotificationsRead(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    await InboxService.markAllRead(user.id)
    return ctx.response.status(responseCodes.INBOX_MARKED_ALL_READ.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.INBOX_MARKED_ALL_READ.code,
        data: null,
      })
    )
  }

  async markNotificationRead(ctx: HttpContext) {
    const user = ctx.auth.getUserOrFail()
    const notification = await InboxService.markRead(user.id, String(ctx.params.id))
    return ctx.response.status(responseCodes.INBOX_MARKED_READ.status).json(
      await ctx.respond({
        success: true,
        message: responseCodes.INBOX_MARKED_READ.code,
        data: notification,
      })
    )
  }
}
