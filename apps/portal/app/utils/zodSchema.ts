import { toTypedSchema } from '@vee-validate/zod'
import type { TypedSchema } from 'vee-validate'
import type * as z from 'zod'

export function zodSchema<TSchema extends z.ZodType>(
  schema: TSchema
): TypedSchema<z.input<TSchema>, z.output<TSchema>> {
  return toTypedSchema(schema as never) as unknown as TypedSchema<
    z.input<TSchema>,
    z.output<TSchema>
  >
}
