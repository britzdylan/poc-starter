import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/lucid'

const dbConfig = defineConfig({
  connection: 'sqlite',

  connections: {
    sqlite: {
      client: 'better-sqlite3',

      connection: {
        filename: app.tmpPath(env.get('DB_DATABASE')),
      },

      useNullAsDefault: true,

      migrations: {
        naturalSort: true,

        paths: ['database/migrations'],
      },

      schemaGeneration: {
        enabled: true,

        rulesPaths: ['./database/schema_rules.js'],
      },
    },
  },
})

export default dbConfig
