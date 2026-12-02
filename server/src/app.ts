import express from 'express'
import { MovieRepository } from './modules/movies/movie.repository'
import { env } from './config/env'
import { MovieService } from './modules/movies/movie.service'
import { MovieController } from './modules/movies/movie.controller'
import { createMovieRouter } from './modules/movies/movie.routes'
import { errorHandler } from './middlewares/errorHandler'
import { AppError } from './errors/AppError'
import { ERROR_CODES } from './constants/errors'
import { createUserRouter } from './modules/users/user.routes'
import { UserController } from './modules/users/user.controller'
import { UserService } from './modules/users/user.service'
import { UserRepository } from './modules/users/user.repository'
import { pool } from './db/pool'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const app = express()

app.use(express.json())

const movieRepository = new MovieRepository({
	url: env.moviesApiUrl,
	apiKey: env.moviesApiKey,
	timeoutMs: env.moviesApiTimeoutMs,
})

const movieService = new MovieService(movieRepository)
const movieController = new MovieController(movieService)

const userRepository = new UserRepository(pool)

const userService = new UserService(userRepository)
const userController = new UserController(userService)

app.get('/api/health', (_req, res) => {
	res.json({ status: 'ok' })
})

app.use('/api/movies', createMovieRouter(movieController))
app.use('/api/users', createUserRouter(userController))
app.use('/api', (_req, _res, next) => {
	next(new AppError(404, ERROR_CODES.ROUTE_NOT_FOUND))
})

const clientDist = fileURLToPath(new URL('../../client/dist/', import.meta.url))
app.use(express.static(clientDist))
app.get('/{*path}', (_req, res) => {
	res.sendFile(path.join(clientDist, 'index.html'))
})

app.use((_req, _res, next) => {
	next(new AppError(404, ERROR_CODES.ROUTE_NOT_FOUND))
})

app.use(errorHandler)

export default app
