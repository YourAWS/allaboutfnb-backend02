import {
	IsString,
	IsArray,
	IsMongoId,
	IsEmail,
	ValidateNested,
} from 'class-validator'
import { Types } from 'mongoose'
import { Type } from 'class-transformer'

class ProductDto {
	@IsString()
	productDescription: string

	@IsString()
	quantity: string

	@IsString()
	frequency: string
}

export class CreateQuoteRequestDto {
	@IsString()
	readonly name: string

	@IsString()
	readonly number: string

	@IsEmail()
	readonly email: string

	@IsString()
	readonly companyName: string

	@IsString()
	readonly businessType: string

	@IsString()
	readonly miscellaneousDetails: string

	@IsString()
	readonly categoryName: string

	@IsArray()
	@IsString({ each: true })
	readonly subcategoriesName: string[]

	@IsArray()
	@IsMongoId({ each: true })
	readonly suppliers: Types.ObjectId[]

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ProductDto)
	readonly products: ProductDto[]
}
