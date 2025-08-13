import { IsEmail, IsNotEmpty, IsString } from 'class-validator'
import { Types } from 'mongoose'

export class CreateWhatsappDto {
	@IsEmail()
	email: string

	@IsString()
	@IsNotEmpty()
	phone: string

	@IsNotEmpty()
	supplier: Types.ObjectId
}
