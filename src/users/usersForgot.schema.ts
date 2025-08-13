import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

export type userForgotDocument = HydratedDocument<UserForgot>

@Schema({ timestamps: true })
export class UserForgot {
	@Prop({ type: String, required: true })
	email: string

	@Prop({ type: String, required: true })
	token: string

	@Prop({ type: String })
	origin: string

	@Prop({ type: String })
	tokenURL: string

	@Prop({ type: Boolean, default: false })
	isUsed: boolean
}

export const userForgotSchema = SchemaFactory.createForClass(UserForgot)
