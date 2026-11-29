function requireEnv(name: string): string {
	const value = process.env[name]?.trim()

	if (!value) {
		throw new Error(`Не задана переменная окружения ${name}`)
	}

	return value
}

const moviesApiUrl = requireEnv('KINOPOISK_URL')
const databaseApiUrl = requireEnv('DATABASE_API_URL')
new URL(moviesApiUrl)
new URL(databaseApiUrl)

export const env = {
	moviesApiUrl,
	databaseApiUrl,
	moviesApiKey: requireEnv('KINOPOISK_API_KEY'),
	moviesApiTimeoutMs: 8_000,
	databaseApiTimeoutsMs: 8_000,
}
