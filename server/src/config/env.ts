function requireEnv(name: string): string {
	const value = process.env[name]?.trim()

	if (!value) {
		throw new Error(`Не задана переменная окружения ${name}`)
	}

	return value
}

const moviesApiUrl = requireEnv('KINOPOISK_URL')
const databaseUrl = requireEnv('DATABASE_URL')
new URL(moviesApiUrl)
const parsedDatabaseUrl = new URL(databaseUrl)
if (!['postgres:', 'postgresql:'].includes(parsedDatabaseUrl.protocol)) {
	throw new Error('DATABASE_URL должен быть адресом PostgreSQL')
}

export const env = {
	moviesApiUrl,
	databaseUrl,
	moviesApiKey: requireEnv('KINOPOISK_API_KEY'),
	moviesApiTimeoutMs: 8_000,
}
