import { IsOptional, IsString, Length } from 'class-validator'

export class ResetPasswordDto {
	@IsString()
	token: string

	@Length(5, 25)
	newPassword: string

	@IsString()
	@IsOptional()
	tokenURL?: string
}
