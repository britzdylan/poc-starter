import vine from '@vinejs/vine'
import type { FieldContext } from '@vinejs/vine/types'
import db from '@adonisjs/lucid/services/db'

type Options = {
  table: string
  column: string
}

async function unique(value: unknown, options: Options, field: FieldContext) {
  if (typeof value !== 'string') {
    return
  }

  const row = await db.from(options.table).where(options.column, value).first()
  if (row) {
    field.report('The {{ field }} has already been taken', 'unique', field)
  }
}

export const uniqueRule = vine.createRule(unique)
