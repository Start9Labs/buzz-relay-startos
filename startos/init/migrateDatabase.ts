import { sdk } from '../sdk'
import { migrateSchema, runDatabaseJob } from '../utils'

// Schema failures must abort init while StartOS can roll back updates.
export const migrateDatabase = sdk.setupOnInit(
  async (effects, kind, progress) => {
    if (!kind) return

    await runDatabaseJob(effects, progress, migrateSchema)
  },
)
