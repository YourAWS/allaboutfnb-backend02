import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type SectionDocument = HydratedDocument<Section>

@Schema({ timestamps: true })
export class Section {
	@Prop({ type: String, required: true })
	name: string

	@Prop({ type: Types.ObjectId, ref: 'Supplier', required: true })
	supplier: Types.ObjectId

	@Prop({ type: [{ type: Types.ObjectId, ref: 'Product' }] })
	products: Types.ObjectId[]
}

export const SectionSchema = SchemaFactory.createForClass(Section)
