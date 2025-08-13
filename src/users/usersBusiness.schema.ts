import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'
import {
	BUSINESS_TYPE,
	ASIAN_CUISINES,
	MIDDLE_EASTERN_MEDITERRANEAN_CUISINES,
	WESTERN_CUISINES,
	OTHERS_CUISINES,
} from './enum/userBusiness'

export type userBusinessDocument = HydratedDocument<UserBusiness>

@Schema({ timestamps: true })
export class UserBusiness {
	@Prop({ type: String, required: true })
	name: string

	@Prop({ type: Types.ObjectId, ref: 'User', required: true })
	user: Types.ObjectId

	@Prop({ type: String })
	description: string

	@Prop({ type: String, required: true })
	location: string

	@Prop({ type: String })
	website: string

	@Prop({ type: [String] })
	images: string[]

	@Prop({ type: Boolean })
	isHalal: boolean

	@Prop({
		type: String,
		enum: Object.values(BUSINESS_TYPE),
	})
	businessType: string

	@Prop({ type: [String], enum: Object.values(ASIAN_CUISINES) })
	cuisineAsian: string[]

	@Prop({
		type: [String],
		enum: Object.values(MIDDLE_EASTERN_MEDITERRANEAN_CUISINES),
	})
	cuisineMiddleEasternMediterranean: string[]

	@Prop({ type: [String], enum: Object.values(WESTERN_CUISINES) })
	cuisineWestern: string[]

	@Prop({ type: [String], enum: Object.values(OTHERS_CUISINES) })
	cuisineOthers: string[]

	@Prop({ type: Boolean, default: false })
	isApproved: boolean
}

export const userBusinessSchema = SchemaFactory.createForClass(UserBusiness)
