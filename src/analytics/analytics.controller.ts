import { Controller, Post, Body, Get, Param, Query } from '@nestjs/common'
import { AnalyticsService } from './analytics.service'
import { ContactClick } from './schemas/contactClick.schema'
import { SupplierVisit } from './schemas/supplierVisit.schema'

@Controller('analytics')
export class AnalyticsController {
	constructor(private readonly analyticsService: AnalyticsService) {}

	@Post('contact-click')
	async recordContactClick(
		@Body() data: Partial<ContactClick>,
	): Promise<ContactClick> {
		return this.analyticsService.recordContactClick(data)
	}

	@Post('supplier-visit')
	async recordSupplierVisit(
		@Body() data: Partial<SupplierVisit>,
	): Promise<SupplierVisit> {
		return this.analyticsService.recordSupplierVisit(data)
	}

	@Get('total-visitors')
	async getTotalVisitors(): Promise<number> {
		return this.analyticsService.getTotalVisitors()
	}

	@Get('unique-visitors')
	async getUniqueVisitors(): Promise<number> {
		return this.analyticsService.getUniqueVisitors()
	}

	@Get('total-visitors/:supplierId')
	async getTotalVisitorsPerSupplier(
		@Param('supplierId') supplierId: string,
	): Promise<number> {
		return this.analyticsService.getTotalVisitorsPerSupplier(supplierId)
	}

	@Get('unique-visitors/:supplierId')
	async getUniqueVisitorsPerSupplier(
		@Param('supplierId') supplierId: string,
	): Promise<number> {
		return this.analyticsService.getUniqueVisitorsPerSupplier(supplierId)
	}

	@Get('total-contact-clicks')
	async getTotalContactClicks(): Promise<number> {
		return this.analyticsService.getTotalContactClicks()
	}

	@Get('total-contact-clicks/:supplierId')
	async getTotalContactClicksPerSupplier(
		@Param('supplierId') supplierId: string,
	): Promise<number> {
		return this.analyticsService.getTotalContactClicksPerSupplier(
			supplierId,
		)
	}

	@Get('total-contact-clicks/:supplierId/:type')
	async getTotalContactClicksPerSupplierByType(
		@Param('supplierId') supplierId: string,
		@Param('type') type: string,
	): Promise<number> {
		return this.analyticsService.getTotalContactClicksPerSupplier(
			supplierId,
			type,
		)
	}

	@Get('/visitors-over-time')
	async getVisitorsOverTime(@Query('supplierId') supplierId?: string) {
		const filter = supplierId ? { supplierId } : {} // Apply filter if supplierId exists
		return this.analyticsService.getVisitorsData(filter)
	}

	@Get('/contact-clicks-over-time')
	async getContactClicksOverTime(@Query('supplierId') supplierId?: string) {
		const filter = supplierId ? { supplierId } : {}
		return this.analyticsService.getContactClicksData(filter)
	}
}
