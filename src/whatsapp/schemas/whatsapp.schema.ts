import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'
import { Supplier } from '../../supplier/supplier.schema'

export type WhatsappDocument = HydratedDocument<Whatsapp>

@Schema({ timestamps: true })
export class Whatsapp {
	@Prop({ type: String, required: true })
	email: string

	@Prop({ type: String, required: true })
	phone: string

	@Prop({ type: Types.ObjectId, ref: 'Supplier', required: true })
	supplier: Types.ObjectId
}

export const WhatsappSchema = SchemaFactory.createForClass(Whatsapp)
