import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument } from 'mongoose'

export type AddListingDocument = HydratedDocument<AddListing>

@Schema({ timestamps: true })
export class AddListing {
	@Prop({ type: String, required: true })
	companyName: string

	@Prop({ type: String, required: true })
	companyTelephone: string

	@Prop({ type: String, required: false })
	companyRegistrationNumber?: string

	@Prop({ type: String, required: false })
	companyFax?: string

	@Prop({ type: String, required: true })
	companyAddress: string

	@Prop({ type: String, required: true })
	postalCode: string

	@Prop({ type: String, required: true })
	companyEmailAddress: string

	@Prop({ type: String, required: true })
	companyWebsite: string

	@Prop({ type: String, required: true })
	companyProfileSummary: string

	@Prop({ type: String, required: true })
	contactPersonName: string
}

export const AddListingSchema = SchemaFactory.createForClass(AddListing)
