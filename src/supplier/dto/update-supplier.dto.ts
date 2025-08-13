import {
	IsString,
	IsOptional,
	IsArray,
	IsMongoId,
	IsUrl,
	ValidateNested,
	IsBoolean,
	IsDate,
} from 'class-validator'
import { Types } from 'mongoose'
import { Transform, TransformFnParams, Type } from 'class-transformer'
import * as sanitizeHtml from 'sanitize-html'

class SubcategoryDto {
	@IsOptional()
	@IsMongoId()
	_id: string

	@IsString()
	label: string

	@IsString()
	value: string
}

class FieldDto {
	@IsOptional()
	@IsMongoId()
	_id: string

	@IsString()
	category: string

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => SubcategoryDto)
	subcategories: SubcategoryDto[]

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => SubcategoryDto)
	selectedSubcategories: SubcategoryDto[]

	@IsBoolean()
	disabled: boolean
}

export class UpdateSupplierDto {
	@IsOptional()
	@IsString()
	readonly name: string

	@IsOptional()
	@IsArray()
	@IsMongoId({ each: true })
	readonly categories: Types.ObjectId[]

	@IsOptional()
	@IsArray()
	@IsMongoId({ each: true })
	readonly subcategories: Types.ObjectId[]

	@IsOptional()
	@IsMongoId()
	readonly user: Types.ObjectId

	@IsOptional()
	@IsString()
	readonly location: string

	@IsOptional()
	@IsUrl()
	readonly logoImage: string

	@IsOptional()
	@IsUrl()
	readonly bannerImage: string

	@IsOptional()
	@IsString()
	readonly excerpt: string

	@IsOptional()
	@IsString()
	@Transform((params: TransformFnParams) => {
		const value = params.value as string
		return sanitizeHtml(value, {
			allowedTags: [
				'b',
				'i',
				'em',
				'strong',
				'a',
				'p',
				'h1',
				'h2',
				'h3',
				'h4',
				'h5',
				'h6',
				'ul',
				'ol',
				'li',
				'iframe',
				'img',
				'span',
				'div',
				'br',
			],
			allowedAttributes: {
				a: ['href', 'target', 'rel', 'class', 'id'],
				iframe: [
					'src',
					'width',
					'height',
					'frameborder',
					'allowfullscreen',
				],
				div: ['class', 'id'],
				img: ['src', 'alt', 'class', 'id'],
			},
			allowedIframeHostnames: ['www.youtube.com'],
			allowedSchemes: ['data', 'http', 'https'],
		})
	})
	readonly description: string

	@IsOptional()
	@IsArray()
	@IsMongoId({ each: true })
	readonly deals: Types.ObjectId[]

	@IsOptional()
	@IsString()
	readonly call: string

	@IsOptional()
	@IsString()
	readonly whatsapp: string

	@IsOptional()
	@IsString()
	readonly wechat: string

	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	readonly accoldatedsAndCertification: string[]

	@IsOptional()
	@IsString()
	readonly map: string

	@IsOptional()
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => FieldDto)
	readonly fields: FieldDto[]

	// In UpdateSupplierDto
	@IsOptional()
	@IsDate()
	@Type(() => Date)
	readonly expiryDate?: Date

	@IsString()
	readonly slug: string

	@IsOptional()
	@IsBoolean()
	readonly isOverseasSupplier: boolean

	@IsOptional()
	@IsBoolean()
	readonly isFeatured: boolean

	@IsOptional()
	@IsBoolean()
	readonly isDraft?: boolean
}
