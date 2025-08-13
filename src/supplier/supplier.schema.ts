import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type SupplierDocument = HydratedDocument<Supplier>

@Schema({ timestamps: true })
export class Supplier {
	@Prop({ type: String, required: true })
	name: string

	@Prop({ type: [Types.ObjectId], ref: 'Category' })
	categories: Types.ObjectId[]

	@Prop({ type: [Types.ObjectId], ref: 'Subcategory' })
	subcategories: Types.ObjectId[]

	@Prop({ type: Types.ObjectId, ref: 'User' })
	user: Types.ObjectId

	@Prop({ type: String, required: false })
	location: string

	@Prop({ type: String, required: false })
	logoImage?: string

	@Prop({ type: String, required: false })
	bannerImage?: string

	@Prop({ type: String, required: false })
	excerpt?: string

	@Prop({ type: String, required: false })
	map?: string

	@Prop({ type: String, required: false })
	description?: string

	@Prop({ type: [Types.ObjectId], ref: 'Deal', required: false })
	deals?: Types.ObjectId[]

	@Prop({ type: String, required: false })
	call?: string

	@Prop({ type: String, required: false })
	whatsapp?: string

	@Prop({ type: String, required: false })
	wechat?: string

	@Prop({ type: [String], required: false })
	accoldatedsAndCertification?: string[]

	@Prop({
		type: [
			{
				category: { type: String, required: true },
				subcategories: [
					{
						label: { type: String, required: true },
						value: { type: String, required: true },
					},
				],
				selectedSubcategories: [
					{
						label: { type: String, required: true },
						value: { type: String, required: true },
					},
				],
				disabled: { type: Boolean, required: true },
			},
		],
		required: false,
	})
	fields?: {
		category: string
		subcategories: { label: string; value: string }[]
		selectedSubcategories: { label: string; value: string }[]
		disabled: boolean
	}[]

	@Prop({ type: Date, required: false })
	expiryDate?: Date

	@Prop({ type: String, required: false })
	slug?: string

	@Prop({ type: Boolean, required: false })
	isOverseasSupplier?: boolean

	@Prop({ type: Boolean, required: false })
	isFeatured?: boolean

	@Prop({ type: [String], required: false })
	deletedLogoImages?: string[]

	@Prop({ type: [String], required: false })
	deletedBannerImages?: string[]

	@Prop({ type: Boolean, default: false })
	isDraft?: boolean
}

export const SupplierSchema = SchemaFactory.createForClass(Supplier)
