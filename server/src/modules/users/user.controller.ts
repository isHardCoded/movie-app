import { NextFunction, Request, Response } from 'express'
import { UserService } from './user.service'

export class UserController {
	constructor(private readonly userService: UserService) {}

	getUsers = async (
		_req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const users = await this.userService.getUsers()

			res.status(200).json(users)
		} catch (error: unknown) {
			next(error)
		}
	}

	getUser = async (
		req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> => {
		try {
			const id = Number(req.params.id)
			const user = await this.userService.getUser(id)

			res.status(200).json(user)
		} catch (error: unknown) {
			next(error)
		}
	}
}
