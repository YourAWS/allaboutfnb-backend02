import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type CategoryDocument = HydratedDocument<Category>

@Schema({ timestamps: true })
export class Category {
	@Prop({ type: String, required: true })
	name: string

	@Prop({ type: String, required: false })
	image?: string

	@Prop({ type: String, required: false })
	slug?: string

	@Prop({ type: [Types.ObjectId], ref: 'Subcategory' })
	subcategories: Types.ObjectId[]

	@Prop({ type: [Types.ObjectId], ref: 'Supplier' })
	suppliers: Types.ObjectId[]

	@Prop({ type: [String], required: false })
	deletedImages?: string[]
}

export const CategorySchema = SchemaFactory.createForClass(Category)
