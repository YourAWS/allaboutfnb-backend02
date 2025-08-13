import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type DealDocument = HydratedDocument<Deal>

@Schema({ timestamps: true })
export class Deal {
	@Prop({ type: String, required: true })
	name: string

	@Prop({ type: String, required: false })
	description: string

	@Prop({ type: String, required: false })
	image?: string

	@Prop({ type: Types.ObjectId, ref: 'Supplier', required: true })
	supplier: Types.ObjectId

	@Prop({ type: Boolean, required: false })
	isApproved?: boolean

	@Prop({
		type: [
			{
				email: { type: String, required: true },
				phone: { type: String, required: true },
				redeemedUser: {
					type: Types.ObjectId,
					ref: 'User',
					required: true,
				},
			},
		],
		required: false,
	})
	redeemDetails?: {
		email: string
		phone: string
		redeemedUser: Types.ObjectId
	}[]

	@Prop({ type: Boolean, required: false })
	isFeatured?: boolean

	@Prop({ type: [String], required: false })
	deletedImages?: string[]

	@Prop({ type: Boolean, default: false })
	isDraft?: boolean
}

export const DealSchema = SchemaFactory.createForClass(Deal)
