import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Pool } from 'pg'
import { UserRepository } from '../src/modules/users/user.repository'

test('getUser uses a parameter and maps database fields', async () => {
	const createdAt = new Date('2026-01-01T00:00:00.000Z')
	const calls: unknown[][] = []
	const pool = {
		query: async (...args: unknown[]) => {
			calls.push(args)
			return {
				rows: [{ id: 7, first_name: 'Ada', last_name: 'Lovelace', created_at: createdAt }],
			}
		},
	} as unknown as Pool

	const user = await new UserRepository(pool).getUser(7)
	assert.deepEqual(user, { id: 7, firstName: 'Ada', lastName: 'Lovelace', createdAt })
	assert.match(calls[0][0] as string, /WHERE id = \$1/)
	assert.deepEqual(calls[0][1], [7])
})

test('getUser returns 404 for a missing or invalid ID', async () => {
	let queryCount = 0
	const pool = {
		query: async () => {
			queryCount += 1
			return { rows: [] }
		},
	} as unknown as Pool
	const repository = new UserRepository(pool)

	await assert.rejects(repository.getUser(5), { statusCode: 404, code: 'USER_NOT_FOUND' })
	await assert.rejects(repository.getUser(Number.NaN), { statusCode: 404, code: 'USER_NOT_FOUND' })
	assert.equal(queryCount, 1)
})
