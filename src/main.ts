import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import * as cookieParser from 'cookie-parser'
import { urlencoded } from 'express'
import helmet from 'helmet'

async function bootstrap() {
	const app = await NestFactory.create(AppModule)

	app.use(urlencoded({ extended: true, limit: '50mb' }))
	app.use(cookieParser())
	// app.use(csurf())
	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			forbidNonWhitelisted: true,
			forbidUnknownValues: false,
		}),
	)
	// app.enableCors({
	// 	origin: allowCors,
	// })
	app.enableCors({
		origin: (origin, callback) => {
			if (
				!origin ||
				origin.includes('allaboutfnb') ||
				origin.includes('vercel.app') ||
				origin.includes('localhost') ||
				origin === process.env.FRONTEND_URL
			) {
				callback(null, true)
			} else {
				callback(new Error('Not allowed by CORS'))
			}
		},
		credentials: true,
		methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
		allowedHeaders: '*',
	})

	app.use(
		helmet({
			referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
		}),
	)

	await app.listen(process.env.APP_PORT ?? 3000)

	if (module.hot) {
		module.hot.accept()
		module.hot.dispose(() => app.close())
	}
}

declare const module: any

bootstrap()
