import { UserSource } from './user-source'
import { User } from './user.types'

export class UserService {
	constructor(private readonly userSource: UserSource) {}

	async getUsers(): Promise<User[]> {
		return this.userSource.getUsers()
	}

	async getUser(id: number): Promise<User> {
		return this.userSource.getUser(id)
	}
}
