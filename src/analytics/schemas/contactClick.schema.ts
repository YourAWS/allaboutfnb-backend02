import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type ContactClickDocument = HydratedDocument<ContactClick>

@Schema({ timestamps: true })
export class ContactClick {
	@Prop({ type: Types.ObjectId, ref: 'Supplier', required: true })
	supplier: Types.ObjectId

	@Prop({
		type: String,
		enum: ['whatsapp', 'email', 'phone'],
		required: true,
	})
	type: 'whatsapp' | 'email' | 'phone'

	@Prop({ type: String, required: true })
	fingerprintId: string // Unique tracking

	@Prop({ type: Date, default: Date.now })
	clickedAt: Date
}

export const ContactClickSchema = SchemaFactory.createForClass(ContactClick)
