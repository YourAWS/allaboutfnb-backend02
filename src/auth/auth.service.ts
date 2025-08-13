import { HttpException, HttpStatus, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { UsersService } from '../users/users.service'

@Injectable()
export class AuthService {
	constructor(
		private usersService: UsersService,
		private jwtService: JwtService,
	) {}

	async validateUser(username: string, userId: string): Promise<any> {
		try {
			const user = await this.usersService.findOne(username)
			if (user && user.id === userId) {
				const { password, ...result } = user
				return result
			}

			throw new HttpException('Validation Failed', HttpStatus.FORBIDDEN)
		} catch (e) {
			console.log('e')
		}
	}

	async login({ username, password }: any) {
		try {
			const user: any = await this.usersService.findOne(username, true)

			if (!user) {
				throw new HttpException('User not found', HttpStatus.FORBIDDEN)
			}

			const { id: userId, role: role } = user

			// validate password with hashing
			const isMatch = await bcrypt.compare(password, user.password)

			if (!isMatch) {
				throw new HttpException(
					'Password verification failed',
					HttpStatus.FORBIDDEN,
				)
			}

			// payload here should be object as always
			const payload = {
				username,
				userId,
				role,
			}

			return {
				username,
				role,
				access_token: this.jwtService.sign(payload),
				supplier: user.supplier,
			}
		} catch (e) {
			throw new HttpException(e.message, HttpStatus.FORBIDDEN)
		}
	}

	async decodedJwt(accessToken: string) {
		return this.jwtService.verify(accessToken)
	}
}
