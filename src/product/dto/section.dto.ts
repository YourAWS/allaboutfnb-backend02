import { IsString, IsMongoId, IsOptional, IsArray } from 'class-validator'
import { Types } from 'mongoose'

export class CreateSectionDto {
	@IsString()
	readonly name: string

	@IsMongoId()
	readonly supplier: Types.ObjectId

	@IsOptional()
	@IsArray()
	@IsMongoId({ each: true })
	readonly products?: Types.ObjectId[]
}

export class UpdateSectionDto {
	@IsOptional()
	@IsString()
	readonly name?: string

	@IsOptional()
	@IsArray()
	@IsMongoId({ each: true })
	readonly products?: Types.ObjectId[]
}
