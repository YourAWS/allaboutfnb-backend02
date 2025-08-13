import {
	BadRequestException,
	Inject,
	Injectable,
	NotFoundException,
	UnauthorizedException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Category, CategoryDocument } from './category.schema'
import { CreateCategoryDto } from './DTO/create-category.dto'
import { UpdateCategoryDto } from './DTO/update-category.dto'
import {
	Subcategory,
	SubcategoryDocument,
} from 'src/subcategory/subcategory.schema'
import { Supplier, SupplierDocument } from 'src/supplier/supplier.schema'
import { UserType } from 'src/users/types/user'
import { S3Service } from 'src/s3/s3.service'
import { v4 as uuidv4 } from 'uuid'

@Injectable()
export class CategoryService {
	constructor(
		//@ts-ignore
		@InjectModel(Category.name)
		private categoryModel: Model<CategoryDocument>,
		//@ts-ignore
		@InjectModel(Subcategory.name)
		private subcategoryModel: Model<SubcategoryDocument>,
		//@ts-ignore
		@InjectModel(Supplier.name)
		private supplierModel: Model<SupplierDocument>,
		@Inject(S3Service) private readonly s3Service: S3Service,
	) {}

	async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
		const { name } = createCategoryDto

		// Check if a category with the same name already exists
		const existingCategory = await this.categoryModel
			.findOne({ name })
			.exec()
		if (existingCategory) {
			throw new BadRequestException(
				`Category with name "${name}" already exists`,
			)
		}

		const createdCategory = new this.categoryModel(createCategoryDto)
		return createdCategory.save()
	}

	async findAll(): Promise<Category[]> {
		return this.categoryModel.find().populate('subcategories').exec()
	}

	async getMenuDropdownCategories(): Promise<Partial<Category>[]> {
		return this.categoryModel.find({}, { _id: 1, name: 1, slug: 1 }).exec()
	}

	async findOne(id: string): Promise<Category> {
		const category = await this.categoryModel.findById(id).exec()
		if (!category) {
			throw new NotFoundException(`Category with ID ${id} not found`)
		}
		return category
	}

	async findByName(name: string): Promise<Category> {
		const category = await this.categoryModel
			.findOne({ name })
			.populate('subcategories')
			.populate('suppliers')
			.exec()
		if (!category) {
			throw new NotFoundException(`Category with name ${name} not found`)
		}
		return category
	}

	async update(
		id: string,
		updateCategoryDto: UpdateCategoryDto,
	): Promise<Category> {
		const existingCategory = await this.categoryModel
			.findByIdAndUpdate(id, updateCategoryDto, { new: true })
			.exec()
		if (!existingCategory) {
			throw new NotFoundException(`Category with ID ${id} not found`)
		}
		return existingCategory
	}

	async remove(id: string): Promise<Category> {
		const session = await this.categoryModel.db.startSession()
		session.startTransaction()

		try {
			// Find and delete the category
			const deletedCategory = await this.categoryModel
				.findByIdAndRemove(id)
				.session(session)
				.exec()
			if (!deletedCategory) {
				throw new NotFoundException(`Category with ID ${id} not found`)
			}

			// Update all subcategories that reference this category
			await this.subcategoryModel
				.updateMany(
					{ category: id },
					{ $set: { category: null } },
					{ session },
				)
				.exec()

			// Remove the category from all suppliers
			await this.supplierModel
				.updateMany(
					{ categories: id },
					{ $pull: { categories: id } },
					{ session },
				)
				.exec()

			await session.commitTransaction()
			session.endSession()

			return deletedCategory
		} catch (error) {
			await session.abortTransaction()
			session.endSession()
			throw error
		}
	}

	async uploadCategoryImage(
		image: Express.Multer.File[],
		user: UserType,
		categoryId: string,
	): Promise<any> {
		if (!user) {
			throw new UnauthorizedException(
				'Unauthorized | User not authenticated',
			)
		}

		// Check if the image is provided
		if (!image) {
			throw new BadRequestException('Image is required')
		}

		// Check if the image is a valid image file
		if (!image[0].mimetype.startsWith('image')) {
			throw new BadRequestException('Invalid image file')
		}

		if (!categoryId) {
			throw new BadRequestException('Category ID is required')
		}

		// Check if the category exists
		const existingCategory = await this.categoryModel.findById(categoryId)
		if (!existingCategory) {
			throw new NotFoundException(
				`Category with ID ${categoryId} not found`,
			)
		}

		const randomID: any = await uuidv4()
		const s3Key = `category-${existingCategory._id}-${randomID}`

		// // Check if image already exists then delete the existing image
		// if (existingCategory.image) {
		// 	const categoryImageUrl = new URL(existingCategory.image)
		// 	const categoryImageKey = categoryImageUrl.pathname.substring(1)
		// 	await this.s3Service.deleteFile(categoryImageKey)
		// }

		// Check if image already exists then mark it for deletion
		if (existingCategory.image) {
			if (!existingCategory.deletedImages) {
				existingCategory.deletedImages = []
			}

			if (
				!existingCategory.deletedImages.includes(existingCategory.image)
			) {
				console.log(
					`Marking category image for deletion: ${existingCategory.image}`,
				)
				existingCategory.deletedImages.push(existingCategory.image)
			} else {
				console.log(
					`Category image URL already marked for deletion: ${existingCategory.image}`,
				)
			}
		}

		// Upload the image to S3
		const uploadedImageURL = await this.s3Service.uploadImage(
			image[0],
			s3Key,
		)

		// Update the category document with the image URL
		existingCategory.image = uploadedImageURL

		await existingCategory.save()

		return {
			message: 'Category image uploaded successfully',
			data: uploadedImageURL,
		}
	}

	async findSuppliersBySlug(slug: string): Promise<any[]> {
		const category = await this.categoryModel
			.findOne({ slug })
			.populate('suppliers')
			.exec()

		if (!category) {
			throw new NotFoundException(
				`Category with slug "${slug}" not found`,
			)
		}

		// Filter out suppliers where isDraft is true
		const filteredSuppliers = (category.suppliers as any[]).filter(
			(supplier) => !supplier.isDraft,
		)

		return filteredSuppliers
	}

	async findPaginatedSuppliersBySlug(
		slug: string,
		page: number = 1,
		limit: number = 10,
	): Promise<any> {
		const category = await this.categoryModel
			.findOne({ slug })
			.populate('suppliers')
			.exec()

		if (!category) {
			throw new NotFoundException(
				`Category with slug "${slug}" not found`,
			)
		}

		// Filter out suppliers where isDraft is true
		const filteredSuppliers = (category.suppliers as any[]).filter(
			(supplier) => !supplier.isDraft,
		)

		// Calculate pagination values
		const totalItems = filteredSuppliers.length
		const totalPages = Math.ceil(totalItems / limit)
		const startIndex = (page - 1) * limit
		const endIndex = Math.min(startIndex + limit, totalItems)

		// Slice the array to get the items for the current page
		const paginatedSuppliers = filteredSuppliers.slice(startIndex, endIndex)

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
