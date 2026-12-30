import { T, VersionInfo } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { postgresDaemons, postgresUrl } from './index'

const TIMEOUT = 1_800_000
const CLEANUP_SCRIPT = '/remove-deleted-reactions-and-edits.sql'

type MigrationUp = Exclude<
  VersionInfo<string>['options']['migrations']['up'],
  symbol | undefined
>
type FullProgressTracker = Parameters<MigrationUp>[0]['progress']

type DatabaseTools = {
  /** Runs `buzz-admin migrate`; resolves to its error output, null on success. */
  migrate: () => Promise<string | null>
  /** Runs psql in unaligned, tuples-only mode; throws on failure. */
  psql: (args: string[]) => Promise<string>
}

/** Runs `job` against a temporary PostgreSQL during init, while no relay is running. */
export async function runDatabaseJob(
  effects: T.Effects,
  progress: FullProgressTracker,
  job: (tools: DatabaseTools) => Promise<void>,
): Promise<void> {
  const password = await storeJson.read((store) => store.pgPassword).once()
  if (!password) throw new Error('No pgPassword found in store.json')

  const relay = sdk.SubContainer.of(
    effects,
    { imageId: 'buzz-relay' },
    sdk.Mounts.of(),
    'buzz-migrate',
  )
  const client = sdk.SubContainer.of(
    effects,
    { imageId: 'postgres' },
    sdk.Mounts.of().mountAssets({
      subpath: 'remove-deleted-reactions-and-edits.sql',
      mountpoint: CLEANUP_SCRIPT,
      type: 'file',
    }),
    'psql',
  )
  const phase = progress.addPhase(i18n('Applying database migrations'), 1)
  let failure: unknown = null

  await postgresDaemons(effects, password)
    .addOneshot('database-job', {
      subcontainer: relay,
      exec: {
        // Failed oneshots retry, so report the error after the chain stops.
        fn: async (_subcontainer, signal) => {
          if (signal.aborted) return null

          phase.start()
          const options = { timeout: TIMEOUT, abort: signal }
          try {
            await job({
              migrate: async () => {
                const result = await relay.exec(
                  ['/usr/local/bin/buzz-admin', 'migrate'],
                  { env: { DATABASE_URL: postgresUrl(password) }, ...options },
                )
                if (result.exitCode === 0) return null
                return (
                  result.stderr.toString().trim() ||
                  `buzz-admin migrate exited with ${result.exitCode}`
                )
              },
              psql: async (args) => {
                const result = await client.execFail(
                  [
                    'psql',
                    '-XqAt',
                    '-v',
                    'ON_ERROR_STOP=1',
                    '-d',
                    postgresUrl(password),
                    ...args,
                  ],
                  options,
                )
                return result.stdout.toString().trim()
              },
            })
          } catch (e) {
            failure = e
          }
          return null
        },
      },
      requires: ['postgres'],
    })
    .runUntilSuccess(TIMEOUT)

  if (failure) throw failure
  phase.complete()
}

export async function migrateSchema({ migrate }: DatabaseTools) {
  const error = await migrate()
  if (error) throw new Error(error)
}

/**
 * Migrates a database last served by relay 0.3.0 or older to the 0.5.0 schema.
 * Upstream's upgrade notes for 0.4.0 and 0.5.0 require both repairs.
 */
export async function migrateSchemaFromBefore040(tools: DatabaseTools) {
  const error = await tools.migrate()
  if (error) {
    // This migration refuses moderation rows that have no channel. The rows can
    // only be repaired once it has stopped: an earlier migration in the same
    // run drops the foreign key that rejects the all-zero home channel id.
    if (!error.includes('while executing migration 20261210222100'))
      throw new Error(error)

    await tools.psql([
      '-1',
      ...['moderation_reports', 'moderation_actions'].flatMap((table) => [
        '-c',
        `UPDATE ${table} SET channel_id = '00000000-0000-0000-0000-000000000000' WHERE channel_id IS NULL`,
      ]),
    ])
    await migrateSchema(tools)
  }

  // The script ends by printing the number of rows it left.
  const remaining = await tools.psql(['-f', CLEANUP_SCRIPT])
  if (remaining !== '0')
    throw new Error(
      `Deleted reactions and edits still to remove: ${remaining || 'unknown'}`,
    )
}
