// @ts-check
import { noCommentsConfig } from '@poc/eslint-plugin'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    ...noCommentsConfig,
    ignores: ['app/components/ui/**'],
  },
  {
    rules: { 'no-empty': ['error', { allowEmptyCatch: true }] },
  }
)
