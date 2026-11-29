export interface User {
	id: number
	firstName: string
	lastName: string
	createdAt: Date
}

export interface CreateUserInput {
	firstName: string
	lastName: string
}
