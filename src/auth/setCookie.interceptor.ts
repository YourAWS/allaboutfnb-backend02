import {
	CallHandler,
	ExecutionContext,
	Injectable,
	NestInterceptor,
} from '@nestjs/common'
import { Observable } from 'rxjs'
import { tap } from 'rxjs/operators'
import { Response } from 'express'
import { COOKIE_EXPIRY_TIME, COOKIE_TOKEN } from 'src/utility/constants'

@Injectable()
export class setAuthCookieInterceptor implements NestInterceptor {
	intercept(
		context: ExecutionContext,
		next: CallHandler<any>,
	): Observable<any> | Promise<Observable<any>> {
		const newtoken: string = COOKIE_TOKEN

		const cookieOptions = {
			maxAge: COOKIE_EXPIRY_TIME,
			httpOnly: true,
			secure: true,
		}

		const res = context.switchToHttp().getResponse<Response>()
		return next.handle().pipe(
			tap((data) => {
				res.cookie(newtoken, data.access_token, cookieOptions)
			}),
		)
	}
}
