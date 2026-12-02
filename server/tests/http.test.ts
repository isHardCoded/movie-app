import assert from 'node:assert/strict'
import { test } from 'node:test'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'

test('built client and API share one Express origin', async () => {
	process.env.DATABASE_URL = 'postgresql://test:test@127.0.0.1:5432/movie_test'
	process.env.KINOPOISK_URL = 'https://example.com/movies'
	process.env.KINOPOISK_API_KEY = 'test'
	const [{ default: app }, { pool }] = await Promise.all([
		import('../src/app'),
		import('../src/db/pool'),
	])
	const server = app.listen(0, '127.0.0.1')
	await once(server, 'listening')
	const port = (server.address() as AddressInfo).port

	try {
		const health = await fetch(`http://127.0.0.1:${port}/api/health`)
		assert.equal(health.status, 200)
		assert.deepEqual(await health.json(), { status: 'ok' })

		const page = await fetch(`http://127.0.0.1:${port}/profile/1`)
		assert.equal(page.status, 200)
		assert.match(await page.text(), /<div id="root"><\/div>/)

		const missingApi = await fetch(`http://127.0.0.1:${port}/api/missing`)
		assert.equal(missingApi.status, 404)
	} finally {
		server.close()
		await once(server, 'close')
		await pool.end()
	}
})
