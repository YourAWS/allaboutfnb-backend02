import { IsString, IsOptional, IsMongoId, IsEnum } from 'class-validator'
import { Types } from 'mongoose'

export enum ProductClassification {
	Food = 'Food',
	Service = 'Service',
	Equipment = 'Equipment',
}

export class CreateProductDto {
	@IsString()
	readonly name: string

	@IsString()
	@IsOptional()
	readonly slug?: string // Optional as we'll generate it if not provided

	@IsString()
	@IsOptional()
	readonly description?: string

	@IsOptional()
	@IsString()
	readonly price?: number

	@IsOptional()
	@IsEnum(ProductClassification)
	readonly classification?: ProductClassification

	@IsOptional()
	@IsMongoId()
	readonly supplier?: Types.ObjectId

	@IsOptional()
	@IsMongoId()
	readonly section?: Types.ObjectId
}
