import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type SubcategoryDocument = HydratedDocument<Subcategory>

@Schema({ timestamps: true })
export class Subcategory {
	@Prop({ type: String, required: true })
	name: string

	@Prop({ type: String, required: false })
	slug?: string

	@Prop({ type: Types.ObjectId, ref: 'Category' })
	category: Types.ObjectId

	@Prop({ type: [Types.ObjectId], ref: 'Supplier' })
	suppliers: Types.ObjectId[]
}

export const SubcategorySchema = SchemaFactory.createForClass(Subcategory)
