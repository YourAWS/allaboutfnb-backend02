import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

export type QuoteRequestDocument = QuoteRequest & Document

@Schema({ timestamps: true })
export class QuoteRequest {
	@Prop({ type: String, required: true })
	name: string

	@Prop({ type: String, required: true })
	number: string

	@Prop({ type: String, required: true })
	email: string

	@Prop({ type: String, required: true })
	companyName: string

	@Prop({ type: String, required: true })
	businessType: string

	@Prop({ type: String, required: true })
	miscellaneousDetails: string

	@Prop({ type: [Types.ObjectId], ref: 'Supplier', required: true })
	suppliers: Types.ObjectId[]

	@Prop({ type: String, required: true })
	categoryName: string

	@Prop({ type: [String], required: true })
	subcategoriesName: string[]

	@Prop({
		type: [
			{
				productDescription: { type: String, required: true },
				quantity: { type: String, required: true },
				frequency: { type: String, required: true },
			},
		],
		required: true,
	})
	products: {
		productDescription: string
		quantity: string
		frequency: string
	}[]
}

export const QuoteRequestSchema = SchemaFactory.createForClass(QuoteRequest)
