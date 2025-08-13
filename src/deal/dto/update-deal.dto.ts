import {
	IsString,
	IsOptional,
	IsMongoId,
	ValidateNested,
	IsObject,
	IsBoolean,
} from 'class-validator'
import { Types } from 'mongoose'
import { Transform, Type } from 'class-transformer'
import { RedeemDetailsDto } from './redeem-details.dto'

export class UpdateDealDto {
	@IsOptional()
	@IsString()
	readonly name?: string

	@IsOptional()
	@IsString()
	readonly description?: string

	@IsOptional()
	@IsBoolean()
	@Transform(({ value }) => {
		if (value === 'true') return true
		if (value === 'false') return false
		return value
	})
	readonly isApproved: boolean

	@IsOptional()
	@IsString()
	readonly image?: string

	@IsOptional()
	@IsMongoId()
	readonly supplier?: Types.ObjectId

	@IsOptional()
	@ValidateNested()
	@Type(() => RedeemDetailsDto)
	@IsObject()
	readonly redeemDetails?: RedeemDetailsDto

	@IsOptional()
	@IsBoolean()
	readonly isFeatured?: boolean

	@IsOptional()
	@IsBoolean()
	@Transform(({ value }) => {
		if (value === 'true') return true
		if (value === 'false') return false
		return value
	})
	readonly isDraft?: boolean
}
