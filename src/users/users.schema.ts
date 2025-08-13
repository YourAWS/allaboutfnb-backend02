import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type userDocument = HydratedDocument<User>

@Schema({ timestamps: true })
export class User {
	@Prop({ type: String, required: true })
	username: string

	@Prop({ type: String, required: true, select: false })
	password: string

	@Prop({
		type: String,
		required: true,
		enum: ['superadmin', 'admin', 'supplier', 'customer'],
		default: 'customer',
	})
	role: string

	@Prop({ type: String, required: false })
	firstName: string

	@Prop({ type: String, required: false })
	lastName: string

	@Prop({ type: String, required: false })
	company: string

	@Prop({ type: String, required: false })
	phoneNumber: string

	@Prop({ type: String, required: false })
	country: string

	@Prop({ type: String, required: false })
	city: string

	@Prop({ type: String, required: false })
	streetAddress: string

	@Prop({ type: String, required: false })
	postalCode: string

	@Prop({ type: Boolean, required: true })
	isApproved: boolean

	@Prop({ type: String, required: false })
	userphoto: string

	@Prop({ type: String, required: false, select: false })
	approvalToken: string

	@Prop({ type: String, required: false, select: false })
	origin: string

	@Prop({ type: String, required: false, select: false })
	approvalTokenURL: string

	@Prop({ type: Types.ObjectId, ref: 'Supplier' })
	supplier: Types.ObjectId
}

export const userSchema = SchemaFactory.createForClass(User)
