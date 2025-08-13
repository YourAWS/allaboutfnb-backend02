import {
	BadRequestException,
	Inject,
	Injectable,
	NotFoundException,
	UnauthorizedException,
	Logger,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { Supplier, SupplierDocument } from './supplier.schema'
import { Category, CategoryDocument } from '../category/category.schema'
import {
	Subcategory,
	SubcategoryDocument,
} from '../subcategory/subcategory.schema'
import { CreateSupplierDto } from './dto/create-supplier.dto'
import { UpdateSupplierDto } from './dto/update-supplier.dto'
import { ROLES } from 'src/auth/role.enum'
import { UserType } from 'src/users/types/user'
import { S3Service } from 'src/s3/s3.service'
import { User, userDocument } from 'src/users/users.schema'
import { Deal, DealDocument } from 'src/deal/deal.schema'
import { v4 as uuidv4 } from 'uuid'
import { QuoteRequest, QuoteRequestDocument } from './quoteRequest.schema'
import { MailService } from 'src/mail/mail.service'
import { CreateQuoteRequestDto } from './dto/create-quote-request.dto'
import { Product, ProductDocument } from 'src/product/schemas/product.schema'
import { Section, SectionDocument } from 'src/product/schemas/section.schema'
import { Cron, CronExpression } from '@nestjs/schedule'

@Injectable()
export class SupplierService {
	private readonly logger = new Logger(SupplierService.name)

	constructor(
		//@ts-ignore
		@InjectModel(Supplier.name)
		private supplierModel: Model<SupplierDocument>,
		//@ts-ignore
		@InjectModel(Category.name)
		private categoryModel: Model<CategoryDocument>,
		//@ts-ignore
		@InjectModel(Subcategory.name)
		private subcategoryModel: Model<SubcategoryDocument>,
		//@ts-ignore
		@InjectModel(User.name)
		private userModel: Model<userDocument>,
		//@ts-ignore
		@InjectModel(Deal.name)
		private dealModel: Model<DealDocument>,
		@Inject(S3Service) private readonly s3Service: S3Service,
		//@ts-ignore
		@InjectModel(QuoteRequest.name)
		private quoteRequestModel: Model<QuoteRequestDocument>,
		//@ts-ignore
		@InjectModel(Product.name)
		private productModel: Model<ProductDocument>,
		//@ts-ignore
		@InjectModel(Section.name)
		private sectionModel: Model<SectionDocument>,
		@Inject(MailService) private readonly mailService: MailService,
	) {}

	async create(createSupplierDto: CreateSupplierDto): Promise<Supplier> {
		const {
			// logoImage,
			// bannerImage,
			// map,
			name,
			categories,
			subcategories,
			location,
			excerpt,
			map,
			description,
			// deals,
			call,
			whatsapp,
			wechat,
			accoldatedsAndCertification,
			fields,
			expiryDate,
			slug,
			isOverseasSupplier,
			isFeatured,
		} = createSupplierDto
		const session = await this.supplierModel.db.startSession()
		session.startTransaction()

		try {
			// Check if a supplier with the same name already exists
			const existingSupplierName = await this.supplierModel
				.findOne({ name })
				.session(session)
			if (existingSupplierName) {
				throw new BadRequestException(
					`Supplier with name ${name} already exists`,
				)
			}

			// Check if a supplier with the same slug already exists
			const existingSupplierSlug = await this.supplierModel
				.findOne({ slug })
				.session(session)
			if (existingSupplierSlug) {
				throw new BadRequestException(
					`Supplier with slug ${slug} already exists`,
				)
			}

			// Validate category IDs
			if (categories && categories.length > 0) {
				for (const categoryId of categories) {
					const categoryExists = await this.categoryModel
						.exists({ _id: categoryId })
						.session(session)
					if (!categoryExists) {
						throw new NotFoundException(
							`Category with ID ${categoryId} not found`,
						)
					}
				}
			}

			// Validate subcategory IDs
			if (subcategories && subcategories.length > 0) {
				for (const subcategoryId of subcategories) {
					const subcategoryExists = await this.subcategoryModel
						.exists({ _id: subcategoryId })
						.session(session)
					if (!subcategoryExists) {
						throw new NotFoundException(
							`Subcategory with ID ${subcategoryId} not found`,
						)
					}
				}
			}

			let expiryDateFormatted
			if (expiryDate) {
				expiryDateFormatted = new Date(expiryDate)
			}

			// Create the supplier
			const createdSupplier = new this.supplierModel({
				name,
				categories,
				subcategories,
				location,
				excerpt,
				map,
				description,
				call,
				whatsapp,
				wechat,
				accoldatedsAndCertification,
				fields,
				expiryDate: expiryDateFormatted,
				slug,
				isOverseasSupplier,
				isFeatured,
			})
			const supplier = await createdSupplier.save({ session })

			// Add supplier ID to the relevant category documents
			if (categories && categories.length > 0) {
				await this.categoryModel.updateMany(
					{ _id: { $in: categories } },
					{ $addToSet: { suppliers: supplier._id } },
					{ session },
				)
			}

			// Add supplier ID to the relevant subcategory documents
			if (subcategories && subcategories.length > 0) {
				await this.subcategoryModel.updateMany(
					{ _id: { $in: subcategories } },
					{ $addToSet: { suppliers: supplier._id } },
					{ session },
				)
			}

			await session.commitTransaction()
			session.endSession()

			return supplier
		} catch (error) {
			await session.abortTransaction()
			session.endSession()
			throw error
		}
	}

	async findAll(): Promise<Supplier[]> {
		return this.supplierModel
			.find()
			.populate({
				path: 'categories',
				select: '-subcategories -createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.populate({
				path: 'subcategories',
				select: '-createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.populate({
				path: 'deals',
				select: '-createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.populate({
				path: 'user',
				select: '-createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.exec()
	}

	async findOne(id: string): Promise<Supplier> {
		const supplier = await this.supplierModel
			.findById(id)
			.populate({
				path: 'categories',
				select: '-subcategories -createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.populate({
				path: 'subcategories',
				select: '-createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.populate({
				path: 'categories',
				select: '-subcategories -createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.populate({
				path: 'deals',
				select: '-createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.populate({
				path: 'user',
				select: '-createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.exec()

		if (!supplier) {
			throw new NotFoundException(`Supplier with ID ${id} not found`)
		}

		return supplier
	}

	async findByName(name: string): Promise<Supplier> {
		const supplier = await this.supplierModel
			.findOne({ name })
			.populate({
				path: 'categories',
				select: '-subcategories -createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.populate({
				path: 'subcategories',
				select: '-createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.populate({
				path: 'categories',
				select: '-subcategories -createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.populate({
				path: 'deals',
				select: '-createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.populate({
				path: 'user',
				select: '-createdAt -updatedAt -__v', // Exclude the specified fields
			})
			.exec()

		if (!supplier) {
			throw new NotFoundException(`Supplier with name ${name} not found`)
		}

		return supplier
	}

	async findBySlug(slug: string): Promise<Supplier> {
		const supplier = await this.supplierModel
			.findOne({ slug })
			.populate({
				path: 'categories',
				select: '-subcategories -createdAt -updatedAt -__v',
			})
			.populate({
				path: 'subcategories',
				select: '-createdAt -updatedAt -__v',
			})
			.populate({
				path: 'deals',
				select: '-createdAt -updatedAt -__v',
			})
			.populate({
				path: 'user',
				select: '-createdAt -updatedAt -__v',
			})
			.exec()

		if (!supplier) {
			throw new NotFoundException(`Supplier with slug ${slug} not found`)
		}

		return supplier
	}

	async update(
		id: string,
		updateSupplierDto: UpdateSupplierDto,
		user: UserType,
	): Promise<Supplier> {
		if (user.role.includes(ROLES.SUPPLIER)) {
			if (user.supplier?.toString() !== id) {
				throw new UnauthorizedException(
					'Unauthorized | Supplier is not associated with the user',
				)
			}
		}

		const { name, categories, subcategories, slug } = updateSupplierDto

		if (!categories && !subcategories) {
			throw new BadRequestException(
				'At least one of the following fields is required: categories, subcategories',
			)
		}

		const session = await this.supplierModel.db.startSession()
		session.startTransaction()

		try {
			// Find the existing supplier
			const existingSupplier = await this.supplierModel
				.findById(id)
				.session(session)
				.exec()
			if (!existingSupplier) {
				throw new NotFoundException(`Supplier with ID ${id} not found`)
			}

			// Check if the new slug is already used by another supplier
			if (slug && slug !== existingSupplier.slug) {
				const existingSupplierWithSlug = await this.supplierModel
					.findOne({ slug })
					.session(session)
				if (existingSupplierWithSlug) {
					throw new BadRequestException(
						`Supplier with slug ${slug} already exists`,
					)
				}
			}

			// Validate category IDs
			if (categories && categories.length > 0) {
				for (const categoryId of categories) {
					const categoryExists = await this.categoryModel
						.exists({ _id: categoryId })
						.session(session)
					if (!categoryExists) {
						throw new NotFoundException(
							`Category with ID ${categoryId} not found`,
						)
					}
				}
			}

			// Validate subcategory IDs
			if (subcategories && subcategories.length > 0) {
				for (const subcategoryId of subcategories) {
					const subcategoryExists = await this.subcategoryModel
						.exists({ _id: subcategoryId })
						.session(session)
					if (!subcategoryExists) {
						throw new NotFoundException(
							`Subcategory with ID ${subcategoryId} not found`,
						)
					}
				}
			}

			// Check for removed categories
			const removedCategories = existingSupplier.categories.filter(
				(categoryId) =>
					!categories.includes(categoryId.toString() as any),
			)

			// Remove supplier ID from the removed categories
			if (removedCategories.length > 0) {
				await this.categoryModel.updateMany(
					{ _id: { $in: removedCategories } },
					{ $pull: { suppliers: id } },
					{ session },
				)
			}

			// Check for removed subcategories
			const removedSubcategories = existingSupplier.subcategories.filter(
				(subcategoryId) =>
					!subcategories.includes(subcategoryId.toString() as any),
			)

			// Remove supplier ID from the removed subcategories
			if (removedSubcategories.length > 0) {
				await this.subcategoryModel.updateMany(
					{ _id: { $in: removedSubcategories } },
					{ $pull: { suppliers: id } },
					{ session },
				)
			}

			// Add supplier ID to the new categories
			await this.categoryModel.updateMany(
				{ _id: { $in: categories } },
				{ $addToSet: { suppliers: id } },
				{ session },
			)

			// Add supplier ID to the new subcategories
			await this.subcategoryModel.updateMany(
				{ _id: { $in: subcategories } },
				{ $addToSet: { suppliers: id } },
				{ session },
			)

			// Update the supplier document
			existingSupplier.name = name
			existingSupplier.categories = categories
			existingSupplier.subcategories = subcategories
			existingSupplier.call = updateSupplierDto.call
			existingSupplier.whatsapp = updateSupplierDto.whatsapp
			existingSupplier.wechat = updateSupplierDto.wechat
			existingSupplier.accoldatedsAndCertification =
				updateSupplierDto.accoldatedsAndCertification
			existingSupplier.map = updateSupplierDto.map
			existingSupplier.description = updateSupplierDto.description
			existingSupplier.excerpt = updateSupplierDto.excerpt
			existingSupplier.map = updateSupplierDto.map
			existingSupplier.location = updateSupplierDto.location
			existingSupplier.fields = updateSupplierDto.fields
			existingSupplier.slug = updateSupplierDto.slug
			existingSupplier.isOverseasSupplier =
				updateSupplierDto.isOverseasSupplier
			existingSupplier.isFeatured = updateSupplierDto.isFeatured

			if (updateSupplierDto.expiryDate) {
				existingSupplier.expiryDate = new Date(
					updateSupplierDto.expiryDate,
				)
			}
			await existingSupplier.save({ session })

			await session.commitTransaction()
			session.endSession()

			return existingSupplier
		} catch (error) {
			await session.abortTransaction()
			session.endSession()
			throw error
		}
	}

	async remove(id: string): Promise<Supplier> {
		// delete supplier images (logo+banner)
		// pulls supplier from category
		// pulls supplier from subcategory
		// delete all deal images
		// delete all deals
		// delete all products + product images
		// delete all associated sections
		// detach supplier from user
		// delete supplier

		const session = await this.supplierModel.db.startSession()
		session.startTransaction()

		try {
			const supplier = await this.supplierModel
				.findByIdAndDelete(id)
				.session(session)
				.exec()

			if (!supplier) {
				throw new NotFoundException(`Supplier with ID ${id} not found`)
			}

			// Remove supplier ID from the relevant category documents
			if (supplier.categories && supplier.categories.length > 0) {
				await this.categoryModel.updateMany(
					{ _id: { $in: supplier.categories } },
					{ $pull: { suppliers: supplier._id } },
					{ session },
				)
			}

			// Remove supplier ID from the relevant subcategory documents
			if (supplier.subcategories && supplier.subcategories.length > 0) {
				await this.subcategoryModel.updateMany(
					{ _id: { $in: supplier.subcategories } },
					{ $pull: { suppliers: supplier._id } },
					{ session },
				)
			}

			// Delete supplier logo and banner images from S3
			if (supplier.logoImage) {
				const key = supplier.logoImage.split('/').pop()
				if (key) {
					await this.s3Service.deleteFile(key)
				}
			}
			if (supplier.bannerImage) {
				const key = supplier.bannerImage.split('/').pop()
				if (key) {
					await this.s3Service.deleteFile(key)
				}
			}

			// Find all products associated with the supplier
			const products = await this.productModel
				.find({ supplier: supplier._id })
				.session(session)

			// Delete product images from S3
			for (const product of products) {
				if (product.image) {
					const key = product.image.split('/').pop()
					if (key) {
						await this.s3Service.deleteFile(key)
					}
				}
			}

			// Delete all products associated with the supplier
			await this.productModel
				.deleteMany({ supplier: supplier._id })
				.session(session)

			// Delete all sections associated with the supplier
			await this.sectionModel
				.deleteMany({ supplier: supplier._id })
				.session(session)

			// User updates
			if (supplier.user) {
				const user = await this.userModel.findById(supplier.user)

				if (user) {
					// Detaching supplier from user
					if (user?.supplier) {
						await this.userModel.updateOne(
							{ _id: user._id },
							{ $unset: { supplier: 1 } },
							{ session },
						)
					}

					// Changing user role to customer
					await this.userModel.updateOne(
						{ _id: user._id },
						{ role: ROLES.CUSTOMER },
						{ session },
					)
				}
			}

			// Get all deals associated with the supplier
			const deals = await this.dealModel
				.find({ supplier: supplier._id })
				.session(session)

			// Delete deal images from S3
			for (const deal of deals) {
				if (deal.image) {
					const key = deal.image.split('/').pop()
					if (key) {
						await this.s3Service.deleteFile(key)
					}
				}
			}

			// Delete all deals associated with the supplier
			await this.dealModel
				.deleteMany({ supplier: supplier._id })
				.session(session)

			await session.commitTransaction()
			session.endSession()

			return supplier
		} catch (error) {
			await session.abortTransaction()
			session.endSession()
			throw error
		}
	}

	async uploadSupplierImage(
		image: Express.Multer.File[],
		user: UserType,
		supplierId: string,
		imageType: 'logo' | 'banner',
	): Promise<any> {
		if (!user) {
			throw new UnauthorizedException(
				'Unauthorized | User not authenticated',
			)
		}

		if (imageType !== 'logo' && imageType !== 'banner') {
			throw new BadRequestException('Invalid image type')
		}

		// Check if the user has the required role | only superadmin can upload logo
		if (imageType === 'logo' && !user.role.includes(ROLES.SUPER_ADMIN)) {
			throw new UnauthorizedException(
				'Unauthorized | Super Admin role required',
			)
		}

		// Check if the user has the required role | only superadmin and supplier can upload banner

		if (
			imageType === 'banner' &&
			!user.role.includes(ROLES.SUPER_ADMIN) &&
			!user.role.includes(ROLES.SUPPLIER)
		) {
			throw new UnauthorizedException(
				'Unauthorized | Super Admin or Supplier role required',
			)
		}

		// Check if the image is provided
		if (!image) {
			throw new BadRequestException('Image is required')
		}

		if (!supplierId) {
			throw new BadRequestException('Supplier ID is required')
		}

		// Check if the supplier exists
		const existingSupplier = await this.supplierModel.findById(supplierId)
		if (!existingSupplier) {
			throw new NotFoundException(
				`Supplier with ID ${supplierId} not found`,
			)
		}

		// Check if the supplier is associated with the user || do not check for super admin
		if (
			user.role.includes(ROLES.SUPPLIER) &&
			existingSupplier.user.toString() !== user._id.toString()
		) {
			throw new UnauthorizedException(
				'Unauthorized | Supplier is not associated with the user',
			)
		}
		const randomID: any = await uuidv4()

		const s3Key = `supplier-${imageType}-${existingSupplier._id}-${randomID}`

		// check if image already exists for banner and logo then delete the existing image
		// if (imageType === 'logo' && existingSupplier.logoImage) {
		// 	const logoImageUrl = new URL(existingSupplier.logoImage)
		// 	const logoImageKey = logoImageUrl.pathname.substring(1)
		// 	await this.s3Service.deleteFile(logoImageKey)
		// }

		// if (imageType === 'banner' && existingSupplier.bannerImage) {
		// 	const bannerImageUrl = new URL(existingSupplier.bannerImage)
		// 	const bannerImageKey = bannerImageUrl.pathname.substring(1)
		// 	await this.s3Service.deleteFile(bannerImageKey)
		// }

		// Initialize deletedLogoImages array if it doesn't exist yet
		if (!existingSupplier.deletedLogoImages) {
			existingSupplier.deletedLogoImages = []
		}

		// Initialize deletedBannerImages array if it doesn't exist yet
		if (!existingSupplier.deletedBannerImages) {
			existingSupplier.deletedBannerImages = []
		}

		// Mark logo image for deletion if it exists and we're updating the logo
		if (imageType === 'logo' && existingSupplier.logoImage) {
			// Check if the URL already exists in the array
			if (
				!existingSupplier.deletedLogoImages.includes(
					existingSupplier.logoImage,
				)
			) {
				console.log(
					`Marking supplier logo for deletion: ${existingSupplier.logoImage}`,
				)
				existingSupplier.deletedLogoImages.push(
					existingSupplier.logoImage,
				)
			} else {
				console.log(
					`Logo URL already marked for deletion: ${existingSupplier.logoImage}`,
				)
			}
		}

		// Mark banner image for deletion if it exists and we're updating the banner
		if (imageType === 'banner' && existingSupplier.bannerImage) {
			// Check if the URL already exists in the array
			if (
				!existingSupplier.deletedBannerImages.includes(
					existingSupplier.bannerImage,
				)
			) {
				console.log(
					`Marking supplier banner for deletion: ${existingSupplier.bannerImage}`,
				)
				existingSupplier.deletedBannerImages.push(
					existingSupplier.bannerImage,
				)
			} else {
				console.log(
					`Banner URL already marked for deletion: ${existingSupplier.bannerImage}`,
				)
			}
		}

		// Upload the image to S3
		const uploadedImageURL = await this.s3Service.uploadImage(
			image[0],
			s3Key,
		)

		// Update the supplier document with the image URL
		if (imageType === 'logo') {
			existingSupplier.logoImage = uploadedImageURL
		} else {
			existingSupplier.bannerImage = uploadedImageURL
		}

		await existingSupplier.save()

		return {
			message: 'Image uploaded successfully',
			data: uploadedImageURL,
		}
	}

	async deleteSupplierImage(
		user: UserType,
		supplierId: string,
		imageType: 'logo' | 'banner',
	): Promise<any> {
		if (!user) {
			throw new UnauthorizedException(
				'Unauthorized | User not authenticated',
			)
		}

		if (imageType !== 'logo' && imageType !== 'banner') {
			throw new BadRequestException('Invalid image type')
		}

		// Check if the user has the required role | only superadmin can delete logo
		if (imageType === 'logo' && !user.role.includes(ROLES.SUPER_ADMIN)) {
			throw new UnauthorizedException(
				'Unauthorized | Super Admin role required',
			)
		}

		// Check if the user has the required role | only superadmin and supplier can delete banner
		if (
			imageType === 'banner' &&
			!user.role.includes(ROLES.SUPER_ADMIN) &&
			!user.role.includes(ROLES.SUPPLIER)
		) {
			throw new UnauthorizedException(
				'Unauthorized | Super Admin or Supplier role required',
			)
		}

		if (!supplierId) {
			throw new BadRequestException('Supplier ID is required')
		}

		// Check if the supplier exists
		const existingSupplier = await this.supplierModel.findById(supplierId)
		if (!existingSupplier) {
			throw new NotFoundException(
				`Supplier with ID ${supplierId} not found`,
			)
		}

		// Check if the supplier is associated with the user || do not check for super admin
		if (
			user.role.includes(ROLES.SUPPLIER) &&
			existingSupplier.user.toString() !== user._id.toString()
		) {
			throw new UnauthorizedException(
				'Unauthorized | Supplier is not associated with the user',
			)
		}

		// Update the supplier document with the image URL
		if (imageType === 'logo') {
			if (existingSupplier.logoImage) {
				const key = existingSupplier.logoImage.split('/').pop()
				if (key) {
					await this.s3Service.deleteFile(key)
				}
			}
			existingSupplier.logoImage = ''
		} else {
			if (existingSupplier.bannerImage) {
				const key = existingSupplier.bannerImage.split('/').pop()
				if (key) {
					await this.s3Service.deleteFile(key)
				}
			}
			existingSupplier.bannerImage = ''
		}
		await existingSupplier.save()

		return {
			message: 'Image deleted successfully',
		}
	}

	async attachUserToSupplier(
		userId: string,
		supplierId: string,
	): Promise<Supplier> {
		if (!supplierId) {
			throw new BadRequestException('Supplier ID is required')
		}

		// Check if the supplier exists
		const existingSupplier = await this.supplierModel.findById(supplierId)
		if (!existingSupplier) {
			throw new NotFoundException(
				`Supplier with ID ${supplierId} not found`,
			)
		}

		// Check if the supplier is already associated with a user
		if (existingSupplier.user) {
			throw new BadRequestException(
				`Supplier with ID ${supplierId} is already associated with a user`,
			)
		}

		//remove user from previous supplier. user.supplier has the id of previous supplier
		const user = await this.userModel.findById(userId)
		if (user?.supplier) {
			await this.supplierModel.updateOne(
				{ _id: user.supplier },
				{ $unset: { user: 1 } },
			)
		}

		// Attach the user to the supplier
		existingSupplier.user = new Types.ObjectId(userId)

		await existingSupplier.save()

		return existingSupplier
	}

	async detachUserFromSupplier(supplierId: string): Promise<Supplier> {
		if (!supplierId) {
			throw new BadRequestException('Supplier ID is required')
		}

		// Check if the supplier exists
		const existingSupplier = await this.supplierModel.findById(supplierId)
		if (!existingSupplier) {
			throw new NotFoundException(
				`Supplier with ID ${supplierId} not found`,
			)
		}

		await this.supplierModel.updateOne(
			{ _id: supplierId },
			{ $unset: { user: 1 } },
		)

		await existingSupplier.save()

		return existingSupplier
	}

	async createQuoteRequest(
		createQuoteRequestDto: CreateQuoteRequestDto,
	): Promise<any> {
		// Store the quote request in MongoDB
		const createdQuoteRequest = new this.quoteRequestModel(
			createQuoteRequestDto,
		)
		await createdQuoteRequest.save()

		// Send email to the user
		await this.mailService.sendQuoteRequestToUser({
			email: createQuoteRequestDto.email,
			createQuoteRequest: createQuoteRequestDto,
		})

		// Send email to the supplier
		for (const supplierId of createQuoteRequestDto.suppliers) {
			const supplier: any = await this.supplierModel
				.findById(supplierId)
				.populate('user')
			if (supplier?.user?.username) {
				await this.mailService.sendQuoteRequestToSupplier({
					email: supplier?.user?.username,
					createQuoteRequest: createQuoteRequestDto,
				})
			}

			//send email to super admins
			const superAdmins = await this.userModel.find({
				role: ROLES.SUPER_ADMIN,
			})
			const emails = superAdmins.map((admin) => admin.username)
			for (const email of emails) {
				await this.mailService.sendQuoteRequestToSupplier({
					email: email,
					createQuoteRequest: createQuoteRequestDto,
				})
			}

			return createdQuoteRequest
		}
	}

	async updateDraftStatus(id: string, isDraft: boolean): Promise<Supplier> {
		const supplier = await this.supplierModel.findById(id)

		if (!supplier) {
			throw new NotFoundException(`Supplier with ID ${id} not found`)
		}

		supplier.isDraft = isDraft

		// Update the isDraft status of related products and deals
		await this.productModel.updateMany(
			{ supplier: new Types.ObjectId(id) },
			{ isDraft: isDraft }, // Update to match the supplier's isDraft status
		)

		await this.dealModel.updateMany(
			{ supplier: id },
			{ isDraft: isDraft }, // Update to match the supplier's isDraft status
		)

		return supplier.save()
	}

	@Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
	async checkExpiringSuppliersAndSendNotifications() {
		this.logger.log('Checking for suppliers expiring in a week...')

		// Calculate the date 7 days from now
		const oneWeekFromNow = new Date()
		oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7)

		// Set time to end of day for the 7-day cutoff
		oneWeekFromNow.setHours(23, 59, 59, 999)

		// Get the current date (start of day)
		const today = new Date()
		today.setHours(0, 0, 0, 0)

		try {
			// Find suppliers expiring in the next 7 days
			const expiringSuppliersQuery = {
				expiryDate: {
					$gte: today,
					$lte: oneWeekFromNow,
				},
				// Optional: Add a field to track if notification has been sent
				// notificationSent: { $ne: true }
			}

			const expiringSuppliers = await this.supplierModel.find(
				expiringSuppliersQuery,
			)

			if (expiringSuppliers.length > 0) {
				this.logger.log(
					`Found ${expiringSuppliers.length} suppliers expiring in the next 7 days`,
				)

				// Find super admin users to notify
				const superAdmins = await this.userModel.find({
					role: ROLES.SUPER_ADMIN,
				})
				const emails = superAdmins.map((admin) => admin.username)

				if (superAdmins.length > 0) {
					//for (const email of emails) {
						// Prepare email data
						const suppliersList = expiringSuppliers.map(
							(supplier) => ({
								name: supplier.name,
								expiryDate:
									supplier.expiryDate?.toLocaleDateString() ??
									'N/A',
								id: supplier._id,
							}),
						)

						// Send email notification

						await this.mailService.sendExpiryNotificationEmail(
							'ahmedbensoudamourri@yahoo.com',
							suppliersList,
						)
						await this.mailService.sendExpiryNotificationEmail(
							'teamyouraws@gmail.com',
							suppliersList,
						)
					//}

					// Optional: Mark these suppliers as notified
					// await this.supplierModel.updateMany(
					//   { _id: { $in: expiringSuppliers.map(s => s._id) } },
					//   { $set: { notificationSent: true } }
					// );
				} else {
					this.logger.warn('No super admins found to notify')
				}
			} else {
				this.logger.log('No suppliers expiring in the next 7 days')
			}
		} catch (error) {
			this.logger.error(
				`Error checking expiring suppliers: ${error.message}`,
				error.stack,
			)
		}
	}
}
