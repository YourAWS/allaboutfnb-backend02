import { IsString, IsOptional } from 'class-validator'

export class UpdateCategoryDto {
	@IsString()
	readonly name: string

	@IsOptional()
	@IsString()
	readonly image?: string

	@IsOptional()
	@IsString()
	readonly slug?: string
}
