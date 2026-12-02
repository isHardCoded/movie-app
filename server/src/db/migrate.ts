import 'dotenv/config'
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import pg from 'pg'

const databaseUrl = process.env.MIGRATION_DATABASE_URL
if (!databaseUrl) {
	throw new Error('Не задана переменная окружения MIGRATION_DATABASE_URL')
}

const client = new pg.Client({ connectionString: databaseUrl })
const migrationsDir = new URL('../../migrations/', import.meta.url)

async function migrate(): Promise<void> {
	await client.connect()
	try {
		await client.query('SELECT pg_advisory_lock(981742)')
		try {
			await client.query(`
				CREATE TABLE IF NOT EXISTS schema_migrations (
					name text PRIMARY KEY,
					checksum text NOT NULL,
					applied_at timestamptz NOT NULL DEFAULT now()
				)
			`)
			const files = (await readdir(migrationsDir))
				.filter((file) => /^\d+_[\w-]+\.sql$/.test(file))
				.sort()
			for (const file of files) {
				const sql = (await readFile(new URL(file, migrationsDir), 'utf8'))
					.replace(/\r\n/g, '\n')
				const checksum = createHash('sha256').update(sql).digest('hex')
				const existing = await client.query<{ checksum: string }>(
					'SELECT checksum FROM schema_migrations WHERE name = $1',
					[file],
				)
				if (existing.rows[0]) {
					if (existing.rows[0].checksum !== checksum) {
						throw new Error(`Миграция ${file} изменена после применения`)
					}
					continue
				}
				await client.query('BEGIN')
				try {
					await client.query(sql)
					await client.query(
						'INSERT INTO schema_migrations (name, checksum) VALUES ($1, $2)',
						[file, checksum],
					)
					await client.query('COMMIT')
					console.log(`Применена миграция ${file}`)
				} catch (error) {
					await client.query('ROLLBACK')
					throw error
				}
			}
		} finally {
			await client.query('SELECT pg_advisory_unlock(981742)')
		}
	} finally {
		await client.end()
	}
}

migrate().catch((error: unknown) => {
	console.error('Не удалось применить миграции', error)
	process.exitCode = 1
})
