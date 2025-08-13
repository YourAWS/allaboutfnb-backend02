import {
	IsString,
	IsOptional,
	IsMongoId,
	ValidateNested,
	IsBoolean,
	IsArray,
} from 'class-validator'
import { Types } from 'mongoose'
import { Transform, Type } from 'class-transformer'
import { RedeemDetailsDto } from './redeem-details.dto'

export class CreateDealDto {
	@IsString()
	readonly name: string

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

	@IsMongoId()
	readonly supplier: Types.ObjectId

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => RedeemDetailsDto)
	readonly redeemDetails?: RedeemDetailsDto[]

	@IsOptional()
	@IsBoolean()
	readonly isFeatured?: boolean
}
