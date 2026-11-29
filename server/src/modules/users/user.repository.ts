import { ERROR_CODES } from '../../constants/errors'
import { AppError } from '../../errors/AppError'
import { UserSource } from './user-source'
import { User } from './user.types'

type UsersApiConfig = {
	url: string
	timeoutMs: number
}

export class UserRepository implements UserSource {
	constructor(private readonly config: UsersApiConfig) {}

	async getUsers(): Promise<User[]> {
		const url = new URL(this.config.url)

		const signal = AbortSignal.timeout(this.config.timeoutMs)

		try {
			const response = await fetch(`${url}/users`, {
				method: 'GET',
				signal,
			})

			if (!response.ok) {
				throw new AppError(
					502,
					ERROR_CODES.USERS_API_ERROR,
					new Error(`Users API returned HTTP ${response.status}`),
				)
			}

			const data: User[] = await response.json()
			return data
		} catch (error: unknown) {
			if (error instanceof AppError) {
				throw error
			}

			if (signal.aborted) {
				throw new AppError(504, ERROR_CODES.USERS_API_TIMEOUT, error)
			}
			console.log(error)
			throw new AppError(502, ERROR_CODES.USERS_API_ERROR, error)
		}
	}

	async getUser(id: number): Promise<User> {
		const url = new URL(this.config.url)

		const signal = AbortSignal.timeout(this.config.timeoutMs)

		try {
			const response = await fetch(`${url}/users/${id}`, {
				method: 'GET',
				signal,
			})

			if (response.status === 404) {
				throw new AppError(
					404,
					ERROR_CODES.USER_NOT_FOUND,
					new Error(`Users API returned HTTP ${response.status}`),
				)
			}

			if (!response.ok) {
				throw new AppError(
					502,
					ERROR_CODES.USERS_API_ERROR,
					new Error(`Users API returned HTTP ${response.status}`),
				)
			}

			const data: User = await response.json()

			return data
		} catch (error: unknown) {
			if (error instanceof AppError) {
				throw error
			}

			if (signal.aborted) {
				throw new AppError(504, ERROR_CODES.USERS_API_TIMEOUT, error)
			}

			throw new AppError(502, ERROR_CODES.USERS_API_ERROR, error)
		}
	}
}
