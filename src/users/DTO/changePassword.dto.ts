import { Length } from 'class-validator'

export class ChangePasswordDto {
	@Length(5, 25)
	oldPassword: string

	@Length(5, 25)
	newPassword: string

	@Length(5, 25)
	newPasswordConfirm: string
}
