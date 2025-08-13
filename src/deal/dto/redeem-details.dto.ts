import { IsMongoId, IsOptional, IsString } from 'class-validator'
import { Types } from 'mongoose'

export class RedeemDetailsDto {
	@IsString()
	email: string

	@IsString()
	phone: string

	@IsOptional()
	@IsMongoId()
	redeemedUser: Types.ObjectId
}
