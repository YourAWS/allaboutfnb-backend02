import { Module } from '@nestjs/common'
import { AnalyticsController } from './analytics.controller'
import { AnalyticsService } from './analytics.service'
import { MongooseModule } from '@nestjs/mongoose'
import { ContactClick, ContactClickSchema } from './schemas/contactClick.schema'
import {
	SupplierVisit,
	SupplierVisitSchema,
} from './schemas/supplierVisit.schema'
import { SupplierModule } from 'src/supplier/supplier.module'

@Module({
	imports: [
		MongooseModule.forFeature([
			{ name: ContactClick.name, schema: ContactClickSchema },
			{ name: SupplierVisit.name, schema: SupplierVisitSchema },
		]),
		SupplierModule,
	],
	controllers: [AnalyticsController],
	providers: [AnalyticsService],
})
export class AnalyticsModule {}
