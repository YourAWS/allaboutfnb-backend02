import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

export type ContactUsDocument = HydratedDocument<ContactUs>

@Schema({ timestamps: true })
export class ContactUs {
	@Prop({ type: String, required: true })
	name: string

	@Prop({ type: String, required: true })
	email: string

	@Prop({ type: String, required: true })
	phone: string

	@Prop({ type: String, required: true })
	subject: string

	@Prop({ type: String, required: true })
	message: string
}

export const ContactUsSchema = SchemaFactory.createForClass(ContactUs)
