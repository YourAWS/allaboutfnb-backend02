import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { HydratedDocument, Types } from 'mongoose'

export type SupplierVisitDocument = HydratedDocument<SupplierVisit>

@Schema({ timestamps: true })
export class SupplierVisit {
	@Prop({ type: Types.ObjectId, ref: 'Supplier', required: true })
	supplier: Types.ObjectId

	@Prop({ type: String, required: true })
	deviceType: 'mobile' | 'tablet' | 'desktop'

	@Prop({ type: String, required: true })
	fingerprintId: string

	@Prop({ type: Date, required: true, default: Date.now })
	visitedAt: Date
}

export const SupplierVisitSchema = SchemaFactory.createForClass(SupplierVisit)
