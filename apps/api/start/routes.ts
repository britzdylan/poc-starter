import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'
import { ROUTE_MAP } from '@poc/constants'
import './routes/auth.js'
import './routes/account.js'

router.get('/', [controllers.HealthChecks, 'show']).as('root')
router.get(`/api${ROUTE_MAP.Health}`, [controllers.HealthChecks, 'show']).as('health')
