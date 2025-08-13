import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import {
	ContactClick,
	ContactClickDocument,
} from './schemas/contactClick.schema'
import {
	SupplierVisit,
	SupplierVisitDocument,
} from './schemas/supplierVisit.schema'

@Injectable()
export class AnalyticsService {
	constructor(
		//@ts-ignore
		@InjectModel(ContactClick.name)
		private contactClickModel: Model<ContactClickDocument>,
		//@ts-ignore
		@InjectModel(SupplierVisit.name)
		private supplierVisitModel: Model<SupplierVisitDocument>,
	) {}

	async recordContactClick(
		data: Partial<ContactClick>,
	): Promise<ContactClick> {
		if (data.supplier) {
			data.supplier = new Types.ObjectId(data.supplier) // Convert supplierId to ObjectId
		}
		const newClick = new this.contactClickModel(data)
		return newClick.save()
	}

	async recordSupplierVisit(
		data: Partial<SupplierVisit>,
	): Promise<SupplierVisit> {
		if (data.supplier) {
			data.supplier = new Types.ObjectId(data.supplier) // Convert supplierId to ObjectId
		}
		const newVisit = new this.supplierVisitModel(data)
		return newVisit.save()
	}

	async getTotalVisitors(): Promise<number> {
		return this.supplierVisitModel.countDocuments()
	}

	async getUniqueVisitors(): Promise<number> {
		return this.supplierVisitModel
			.distinct('fingerprintId')
			.then((res) => res.length)
	}

	async getTotalVisitorsPerSupplier(supplierId: string): Promise<number> {
		return this.supplierVisitModel.countDocuments({ supplier: supplierId })
	}

	async getUniqueVisitorsPerSupplier(supplierId: string): Promise<number> {
		return this.supplierVisitModel
			.distinct('fingerprintId', { supplier: supplierId })
			.then((res) => res.length)
	}

	async getTotalContactClicks(type?: string): Promise<number> {
		return type
			? this.contactClickModel.countDocuments({ type })
			: this.contactClickModel.countDocuments()
	}

	async getTotalContactClicksPerSupplier(
		supplierId: string,
		type?: string,
	): Promise<number> {
		return type
			? this.contactClickModel.countDocuments({
					supplier: supplierId,
					type,
			  })
			: this.contactClickModel.countDocuments({ supplier: supplierId })
	}

	async getVisitorsOverTime(): Promise<any> {
		return this.supplierVisitModel.aggregate([
			{
				$group: {
					_id: {
						$dateToString: {
							format: '%Y-%m-%d',
							date: '$createdAt',
						},
					},
					totalVisitors: { $sum: 1 },
					uniqueVisitors: { $addToSet: '$fingerprintId' },
				},
			},
			{
				$project: {
					_id: 1,
					totalVisitors: 1,
					uniqueVisitors: { $size: '$uniqueVisitors' },
				},
			},
			{ $sort: { _id: 1 } },
		])
	}

	async getContactClicksOverTime(): Promise<any> {
		return this.contactClickModel.aggregate([
			{
				$group: {
					_id: {
						$dateToString: {
							format: '%Y-%m-%d',
							date: '$createdAt',
						},
					},
					emailClicks: {
						$sum: { $cond: [{ $eq: ['$type', 'email'] }, 1, 0] },
					},
					whatsappClicks: {
						$sum: { $cond: [{ $eq: ['$type', 'whatsapp'] }, 1, 0] },
					},
					callClicks: {
						$sum: { $cond: [{ $eq: ['$type', 'call'] }, 1, 0] },
					},
				},
			},
			{ $sort: { _id: 1 } },
		])
	}

	async getVisitorsData(filter: any): Promise<any> {
		const matchStage: any = {}

		// Convert supplierId to ObjectId only if it's provided and valid
		if (filter.supplierId && Types.ObjectId.isValid(filter.supplierId)) {
			matchStage.supplier = new Types.ObjectId(filter.supplierId)
		}

		return this.supplierVisitModel.aggregate([
			{ $match: matchStage },
			{
				$group: {
					_id: {
						$dateToString: {
							format: '%Y-%m-%d',
							date: '$visitedAt', // Use visitedAt instead of createdAt
						},
					},
					totalVisitors: { $sum: 1 },
					uniqueVisitors: { $addToSet: '$fingerprintId' },
				},
			},
			{
				$project: {
					_id: 1,
					totalVisitors: 1,
					uniqueVisitors: { $size: '$uniqueVisitors' },
				},
			},
			{ $sort: { _id: 1 } },
		])
	}

	async getContactClicksData(filter: any): Promise<any> {
		const matchStage: any = {}

		// Convert supplierId to ObjectId only if it's provided and valid
		if (filter.supplierId && Types.ObjectId.isValid(filter.supplierId)) {
			matchStage.supplier = new Types.ObjectId(filter.supplierId)
		}

		return this.contactClickModel.aggregate([
			{ $match: matchStage },
			{
				$group: {
					_id: {
						$dateToString: {
							format: '%Y-%m-%d',
							date: '$clickedAt', // Use clickedAt instead of createdAt
						},
					},
					emailClicks: {
						$sum: { $cond: [{ $eq: ['$type', 'email'] }, 1, 0] },
					},
					whatsappClicks: {
						$sum: { $cond: [{ $eq: ['$type', 'whatsapp'] }, 1, 0] },
					},
					callClicks: {
						$sum: { $cond: [{ $eq: ['$type', 'phone'] }, 1, 0] }, // Fix type 'phone' instead of 'call'
					},
				},
			},
			{ $sort: { _id: 1 } },
		])
	}
}
