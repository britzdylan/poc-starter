import type { HttpContext } from '@adonisjs/core/http'
import { responseCodes } from '#codes/response_codes'

export default class HealthChecksController {
  async show({ response }: HttpContext) {
    return response.status(responseCodes.HEALTH_OK.status).json({
      success: true,
      message: responseCodes.HEALTH_OK.code,
      data: { status: 'ok' },
    })
  }
}
