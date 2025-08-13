import {
	Injectable,
	NotFoundException,
	BadRequestException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Subcategory, SubcategoryDocument } from './subcategory.schema'
import { CreateSubcategoryDto } from './dto/create-subcategory.dto'
import { UpdateSubcategoryDto } from './dto/update-subcategory.dto'
import { Category, CategoryDocument } from '../category/category.schema'
import { Supplier, SupplierDocument } from 'src/supplier/supplier.schema'

@Injectable()
export class SubcategoryService {
	constructor(
		//@ts-ignore
		@InjectModel(Subcategory.name)
		private subcategoryModel: Model<SubcategoryDocument>,
		//@ts-ignore
		@InjectModel(Category.name)
		private categoryModel: Model<CategoryDocument>,
		//@ts-ignore
		@InjectModel(Supplier.name)
		private supplierModel: Model<SupplierDocument>,
	) {}

	async create(
		createSubcategoryDto: CreateSubcategoryDto,
	): Promise<Subcategory> {
		const { category } = createSubcategoryDto

		// Check if the parent category exists
		const parentCategory = await this.categoryModel
			.findById(category)
			.exec()
		if (!parentCategory) {
			throw new NotFoundException(
				`Category with ID ${category} not found`,
			)
		}

		// Create the subcategory
		const createdSubcategory = new this.subcategoryModel(
			createSubcategoryDto,
		)
		const savedSubcategory = await createdSubcategory.save()

		// Add the subcategory to the parent category's subcategories array
		parentCategory.subcategories.push(savedSubcategory._id)
		await parentCategory.save()

		return savedSubcategory
	}

	async findAll(): Promise<Subcategory[]> {
		return this.subcategoryModel.find().populate('category').exec()
	}

	async findOne(id: string): Promise<Subcategory> {
		const subcategory = await this.subcategoryModel.findById(id).exec()
		if (!subcategory) {
			throw new NotFoundException(`Subcategory with ID ${id} not found`)
		}
		return subcategory
	}

	async update(
		id: string,
		updateSubcategoryDto: UpdateSubcategoryDto,
	): Promise<Subcategory> {
		const session = await this.subcategoryModel.db.startSession()
		session.startTransaction()

		try {
			const existingSubcategory = await this.subcategoryModel
				.findById(id)
				.session(session)
				.exec()

			if (!existingSubcategory) {
				throw new NotFoundException(
					`Subcategory with ID ${id} not found`,
				)
			}

			// Check if the category has changed
			const { category } = updateSubcategoryDto
			if (
				category &&
				category.toString() !== existingSubcategory.category.toString()
			) {
				// Remove the subcategory from the old category's subcategories array
				await this.categoryModel
					.updateOne(
						{ _id: existingSubcategory.category },
						{ $pull: { subcategories: existingSubcategory._id } },
						{ session },
					)
					.exec()

				// Add the subcategory to the new category's subcategories array
				await this.categoryModel
					.updateOne(
						{ _id: category },
						{ $push: { subcategories: existingSubcategory._id } },
						{ session },
					)
					.exec()
			}

			// Update the subcategory
			const updatedSubcategory = await this.subcategoryModel
				.findByIdAndUpdate(id, updateSubcategoryDto, {
					new: true,
					session,
				})
				.exec()

			await session.commitTransaction()
			session.endSession()

			if (!updatedSubcategory) {
				throw new NotFoundException(
					`Subcategory with ID ${id} not found`,
				)
			}
			return updatedSubcategory
		} catch (error) {
			await session.abortTransaction()
			session.endSession()
			throw error
		}
	}

	async remove(id: string): Promise<Subcategory> {
		const session = await this.subcategoryModel.db.startSession()
		session.startTransaction()

		try {
			const subcategory = await this.subcategoryModel
				.findById(id)
				.session(session)
				.exec()
			if (!subcategory) {
				throw new NotFoundException(
					`Subcategory with ID ${id} not found`,
				)
			}

			// Remove the subcategory from the parent category's subcategories array
			await this.categoryModel
				.updateOne(
					{ _id: subcategory.category },
					{ $pull: { subcategories: subcategory._id } },
					{ session },
				)
				.exec()

			// Remove the subcategory from all suppliers
			await this.supplierModel
				.updateMany(
					{ subcategories: id },
					{ $pull: { subcategories: id } },
					{ session },
				)
				.exec()

			// Delete the subcategory
			await this.subcategoryModel
				.findByIdAndRemove(id)
				.session(session)
				.exec()

			await session.commitTransaction()
			session.endSession()

			return subcategory
		} catch (error) {
			await session.abortTransaction()
			session.endSession()
			throw error
		}
	}

	async findSuppliersBySlug(slug: string): Promise<any[]> {
		const subcategory = await this.subcategoryModel
			.findOne({ slug })
			.populate('suppliers')
			.exec()

		if (!subcategory) {
			throw new NotFoundException(
				`Subcategory with slug "${slug}" not found`,
			)
		}

		return subcategory.suppliers
	}

	async findPaginatedSuppliersBySlug(
		slug: string,
		page: number = 1,
		limit: number = 10,
	): Promise<any> {
		const subcategory = await this.subcategoryModel
			.findOne({ slug })
			.populate('suppliers')
			.exec()

		if (!subcategory) {
			throw new NotFoundException(
				`Subcategory with slug "${slug}" not found`,
			)
		}

		// Get all suppliers
		const allSuppliers = subcategory.suppliers

		// Calculate pagination values
		const totalItems = allSuppliers.length
		const totalPages = Math.ceil(totalItems / limit)
		const startIndex = (page - 1) * limit
		const endIndex = Math.min(startIndex + limit, totalItems)

		// Slice the array to get the items for the current page
		const paginatedSuppliers = allSuppliers.slice(startIndex, endIndex)

		return {
			suppliers: paginatedSuppliers,
			pagination: {
				totalItems,
				totalPages,
				currentPage: page,
				limit,
			},
		}
	}
}
