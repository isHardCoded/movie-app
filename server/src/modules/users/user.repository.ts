import type { Pool } from 'pg'
import { ERROR_CODES } from '../../constants/errors'
import { AppError } from '../../errors/AppError'
import { UserSource } from './user-source'
import { User } from './user.types'

type UserRow = {
	id: number
	first_name: string
	last_name: string
	created_at: Date
}

export class UserRepository implements UserSource {
	constructor(private readonly pool: Pool) {}

	async getUsers(): Promise<User[]> {
		const result = await this.pool.query<UserRow>(
			'SELECT id, first_name, last_name, created_at FROM users ORDER BY id',
		)
		return result.rows.map(this.toUser)
	}

	async getUser(id: number): Promise<User> {
		if (!Number.isSafeInteger(id) || id < 1) {
			throw new AppError(404, ERROR_CODES.USER_NOT_FOUND)
		}
		const result = await this.pool.query<UserRow>(
			'SELECT id, first_name, last_name, created_at FROM users WHERE id = $1',
			[id],
		)
		const row = result.rows[0]
		if (!row) {
			throw new AppError(404, ERROR_CODES.USER_NOT_FOUND)
		}
		return this.toUser(row)
	}

	private toUser(row: UserRow): User {
		return {
			id: row.id,
			firstName: row.first_name,
			lastName: row.last_name,
			createdAt: row.created_at,
		}
	}
}
