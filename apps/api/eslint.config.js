import { configApp } from '@adonisjs/eslint-config'
import { noCommentsConfig } from '@poc/eslint-plugin'

export default configApp(
  { ignores: ['modules/**', '.adonisjs/**', 'database/schema.ts', 'build/**', 'tmp/**'] },
  noCommentsConfig
)
