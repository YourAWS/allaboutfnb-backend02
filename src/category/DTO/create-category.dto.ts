import { IsString, IsOptional, IsArray, IsMongoId } from 'class-validator'

export class CreateCategoryDto {
	@IsString()
	readonly name: string

	@IsOptional()
	@IsString()
	readonly image?: string

	@IsOptional()
	@IsString()
	readonly slug?: string

	@IsOptional()
	@IsArray()
	@IsMongoId({ each: true })
	readonly subcategories?: string[]

	@IsOptional()
	@IsArray()
	@IsMongoId({ each: true })
	readonly suppliers?: string[]
}
