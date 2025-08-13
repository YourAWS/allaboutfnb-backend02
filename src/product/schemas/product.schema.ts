import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type ProductDocument = HydratedDocument<Product>

export enum ProductClassification {
	Food = 'Food',
	Service = 'Service',
	Equipment = 'Equipment',
}

@Schema({ timestamps: true })
export class Product {
	@Prop({ type: String, required: true })
	name: string

	@Prop({ type: String, required: true, unique: true })
	slug: string

	@Prop({ type: String, required: false })
	description: string

	@Prop({ type: String, required: false })
	price: string

	@Prop({ type: String, required: false })
	image: string

	@Prop({ type: String, enum: ProductClassification, required: true })
	classification: ProductClassification

	@Prop({ type: Types.ObjectId, ref: 'Supplier' })
	supplier: Types.ObjectId

	@Prop({ type: Types.ObjectId, ref: 'Section', required: false })
	section?: Types.ObjectId

	@Prop({ type: [String], required: false })
	deletedImages?: string[]

	@Prop({ type: Boolean, default: false })
	isDraft?: boolean
}

export const ProductSchema = SchemaFactory.createForClass(Product)
