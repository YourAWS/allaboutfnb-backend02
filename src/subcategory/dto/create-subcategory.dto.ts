import { IsString, IsOptional, IsArray, IsMongoId } from 'class-validator'

export class CreateSubcategoryDto {
	@IsString()
	readonly name: string

	@IsOptional()
	@IsString()
	readonly slug?: string

	@IsOptional()
	@IsMongoId({ each: true })
	readonly category?: string

	@IsOptional()
	@IsArray()
	@IsMongoId({ each: true })
	readonly suppliers?: string[]
}
