import {
	IsString,
	IsBoolean,
	IsOptional,
	IsArray,
	IsEnum,
} from 'class-validator'
import { Transform } from 'class-transformer'
import {
	BUSINESS_TYPE,
	ASIAN_CUISINES,
	MIDDLE_EASTERN_MEDITERRANEAN_CUISINES,
	WESTERN_CUISINES,
	OTHERS_CUISINES,
} from '../enum/userBusiness'

export class CreateUserBusinessDto {
	@IsString()
	name: string

	@IsString()
	location: string

	@IsOptional()
	@IsString()
	description?: string

	@IsOptional()
	@IsString()
	website?: string

	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	images?: string[]

	@IsOptional()
	@IsBoolean()
	@Transform(({ value }) => {
		if (value === 'true') return true
		if (value === 'false') return false
		return value
	})
	isHalal: boolean

	@IsOptional()
	@IsEnum(BUSINESS_TYPE)
	businessType?: BUSINESS_TYPE

	@IsOptional()
	@IsArray()
	@IsEnum(ASIAN_CUISINES, { each: true })
	cuisineAsian?: ASIAN_CUISINES[]

	@IsOptional()
	@IsArray()
	@IsEnum(MIDDLE_EASTERN_MEDITERRANEAN_CUISINES, { each: true })
	cuisineMiddleEasternMediterranean?: MIDDLE_EASTERN_MEDITERRANEAN_CUISINES[]

	@IsOptional()
	@IsArray()
	@IsEnum(WESTERN_CUISINES, { each: true })
	cuisineWestern?: WESTERN_CUISINES[]

	@IsOptional()
	@IsArray()
	@IsEnum(OTHERS_CUISINES, { each: true })
	cuisineOthers?: OTHERS_CUISINES[]

	@IsOptional()
	@IsBoolean()
	isEnabled = true
}

export class UpdateUserBusinessDto extends CreateUserBusinessDto {}

export class UpdateBusinessApprovalDto {
	@IsBoolean()
	@Transform(({ value }) => {
		if (value === 'true') return true
		if (value === 'false') return false
		return value
	})
	isApproved: boolean
}
