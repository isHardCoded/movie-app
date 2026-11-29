import { Router } from 'express'
import { UserController } from './user.controller'

export function createUserRouter(controller: UserController): Router {
	const router = Router()

	router.get('/', controller.getUsers)
	router.get('/:id', controller.getUser)
	return router
}
