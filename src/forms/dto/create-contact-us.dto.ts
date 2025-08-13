import { IsString, IsEmail } from 'class-validator'

export class CreateContactUsDto {
	@IsString()
	readonly name: string

	@IsEmail()
	readonly email: string

	@IsString()
	readonly phone: string

	@IsString()
	readonly subject: string

	@IsString()
	readonly message: string
}
