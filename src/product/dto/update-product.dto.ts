import {
	IsString,
	IsOptional,
	IsMongoId,
	IsEnum,
	IsBoolean,
} from 'class-validator'
import { Types } from 'mongoose'
import { ProductClassification } from './create-product.dto'
import { Transform } from 'class-transformer'

export class UpdateProductDto {
	@IsOptional()
	@IsString()
	readonly name?: string

	@IsOptional()
	@IsString()
	readonly slug?: string

	@IsOptional()
	@IsString()
	readonly description?: string

	@IsOptional()
	@IsString()
	readonly price?: string

	@IsOptional()
	@IsEnum(ProductClassification)
	readonly classification?: ProductClassification

	@IsOptional()
	@IsMongoId()
	readonly section?: Types.ObjectId

	@IsOptional()
	@IsBoolean()
	@Transform(({ value }) => {
		if (value === 'true') return true
		if (value === 'false') return false
		return value
	})
	readonly isDraft?: boolean
}
