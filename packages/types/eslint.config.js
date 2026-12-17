import { noCommentsConfig } from '@poc/eslint-plugin'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**'] },
  { files: ['**/*.ts'], languageOptions: { parser: tseslint.parser } },
  noCommentsConfig
)
