import pg from 'pg'
import { env } from '../config/env'

export const pool = new pg.Pool({
	connectionString: env.databaseUrl,
	max: 5,
	connectionTimeoutMillis: 8_000,
})

pool.on('error', (error) => {
	console.error('PostgreSQL connection error', error)
})
