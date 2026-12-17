import { execSync } from 'node:child_process'
import { copyFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const api = join(root, 'apps/api')

function run(command, cwd = root) {
  console.log(`> ${command}`)
  execSync(command, { cwd, stdio: 'inherit', env: { ...process.env, TURBO_TELEMETRY_DISABLED: '1' } })
}

const envFile = join(api, '.env')
if (!existsSync(envFile)) {
  copyFileSync(join(api, '.env.example'), envFile)
  run('node ace generate:key', api)
}

run('npx turbo run build --filter=./packages/*')
run('node ace codegen', api)
run('node ace migration:run --force', api)
run('node ace db:seed', api)

console.log('\nSetup complete. Run `npm run dev` and log in with demo@poc.test / Password123!')
