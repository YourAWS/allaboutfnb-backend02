import {
	Injectable,
	Inject,
	BadRequestException,
	NotFoundException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import {
	Product,
	ProductClassification,
	ProductDocument,
} from './schemas/product.schema'
import { CreateProductDto } from './dto/create-product.dto'
import { Section } from './schemas/section.schema'
import { UserType } from 'src/users/types/user'
import { ROLES } from 'src/auth/role.enum'
import { UpdateProductDto } from './dto/update-product.dto'
import { S3Service } from 'src/s3/s3.service'
import { MailService } from 'src/mail/mail.service'
import { v4 as uuidv4 } from 'uuid'

@Injectable()
export class ProductService {
	constructor(
		// @ts-ignore
		@InjectModel(Product.name)
		private readonly productModel: Model<ProductDocument>,
		// @ts-ignore
		@InjectModel(Section.name)
		private readonly sectionModel: Model<Section>,
		// @ts-ignore
		@Inject(S3Service) private readonly s3Service: S3Service,
		// @ts-ignore
		@Inject(MailService) private readonly mailService: MailService,
	) {}

	async create(
		createProductDto: CreateProductDto,
		user: UserType,
	): Promise<Product> {
		const { supplier, section, name } = createProductDto

		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== supplier?.toString()
		) {
			throw new BadRequestException(
				'You are not allowed to create products for other suppliers',
			)
		}

		// If no section is provided, assign the default "General" section
		let assignedSection = section

		if (section) {
			// Check if the provided section exists
			const existingSection = await this.sectionModel.findById(section)
			if (!existingSection) {
				throw new BadRequestException(
					`Section with ID ${section} not found`,
				)
			}
		} else {
			// If no section is provided, assign the default "General" section
			let defaultSection = await this.sectionModel.findOne({
				supplier: new Types.ObjectId(supplier),
				name: 'General',
			})

			if (!defaultSection) {
				defaultSection = await this.sectionModel.create({
					name: 'General',
					supplier: new Types.ObjectId(supplier),
				})
			}

			assignedSection = defaultSection._id
		}

		const slug = createProductDto.slug

		// Check if slug is already taken by another product
		if (slug) {
			const existingProductWithSlug = await this.productModel.findOne({
				slug,
			})
			if (existingProductWithSlug) {
				throw new BadRequestException(
					`Slug '${slug}' is already taken. Please choose another.`,
				)
			}
		}

		const product = new this.productModel({
			...createProductDto,
			slug,
			supplier: new Types.ObjectId(supplier),
			section: assignedSection,
		})

		await product.save()

		await this.sectionModel.findByIdAndUpdate(assignedSection, {
			$push: { products: product._id },
		})

		return product
	}

	async update(
		productId: string,
		updateProductDto: UpdateProductDto,
		user: UserType,
	): Promise<any> {
		const product = await this.productModel.findById(productId)

		if (!product) {
			throw new BadRequestException(
				`Product with ID ${productId} not found`,
			)
		}

		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== product.supplier.toString()
		) {
			throw new BadRequestException(
				'You are not allowed to update products of other suppliers',
			)
		}

		if (updateProductDto.section) {
			const sectionExists = await this.sectionModel.findById(
				updateProductDto.section,
			)
			if (!sectionExists) {
				throw new BadRequestException(
					`Section with ID ${updateProductDto.section} not found`,
				)
			}
		}

		// Check if slug is being updated and if it is already taken by another product
		if (updateProductDto.slug) {
			const existingProductWithSlug = await this.productModel.findOne({
				slug: updateProductDto.slug,
			})
			if (
				existingProductWithSlug &&
				existingProductWithSlug._id.toString() !== productId
			) {
				throw new BadRequestException(
					`Slug '${updateProductDto.slug}' is already taken. Please choose another.`,
				)
			}
		}

		const updatedProduct = await this.productModel.findByIdAndUpdate(
			productId,
			{ ...updateProductDto },
			{ new: true },
		)

		return updatedProduct
	}

	async delete(
		productId: string,
		user: UserType,
	): Promise<{ message: string }> {
		const product = await this.productModel.findById(productId)

		if (!product) {
			throw new BadRequestException(
				`Product with ID ${productId} not found`,
			)
		}

		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== product.supplier.toString()
		) {
			throw new BadRequestException(
				'You are not allowed to delete products of other suppliers',
			)
		}

		// Remove product from its section
		await this.sectionModel.findByIdAndUpdate(product.section, {
			$pull: { products: product._id },
		})

		// Delete product image from S3 if it exists
		if (product.image) {
			const key = product.image.split('/').pop()
			if (key) {
				await this.s3Service.deleteFile(key)
			}
		}

		// Delete the product
		await this.productModel.findByIdAndDelete(productId)

		return { message: 'Product deleted successfully' }
	}

	async findAll(): Promise<Product[]> {
		return this.productModel
			.find()
			.populate('section')
			.populate({
				path: 'supplier',
				select: '-createdAt -updatedAt -__v -fields',
			})
			.exec()
	}

	async findById(id: string): Promise<Product | null> {
		const product = this.productModel
			.findById(id)
			.populate('section')
			.populate({
				path: 'supplier',
				select: '-createdAt -updatedAt -__v -fields',
			})
			.exec()
		if (!product) {
			throw new BadRequestException(`Product with ID ${id} not found`)
		}
		return product
	}

	async findBySlug(slug: string): Promise<Product | null> {
		const product = await this.productModel
			.findOne({ slug })
			.populate('section')
			.populate({
				path: 'supplier',
				select: '-createdAt -updatedAt -__v -fields',
			})
			.exec()

		if (!product) {
			throw new NotFoundException(`Product with slug '${slug}' not found`)
		}

		return product
	}

	async findBySupplier(supplierId: string): Promise<Product[]> {
		return this.productModel
			.find({ supplier: new Types.ObjectId(supplierId) })
			.populate('section')
			.populate({
				path: 'supplier',
				select: '-createdAt -updatedAt -__v -fields',
			})
			.exec()
	}

	async uploadProductImage(
		image: Express.Multer.File[],
		user: UserType,
		productId: string,
	): Promise<any> {
		// Check if the image is provided
		if (!image) {
			throw new BadRequestException('Image is required')
		}

		// Check if the image is a valid image file
		if (!image[0].mimetype.startsWith('image')) {
			throw new BadRequestException('Invalid image file')
		}

		if (!productId) {
			throw new BadRequestException('Product ID is required')
		}

		// Check if the deal exists
		const product = await this.productModel.findById(productId)
		if (!product) {
			throw new NotFoundException(
				`Product with ID ${productId} not found`,
			)
		}

		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== product.supplier.toString()
		) {
			throw new BadRequestException(
				'Product is not associated with Supplier',
			)
		}

		const randomID: any = await uuidv4()
		const s3Key = `product-${product._id}-${randomID}`

		// Initialize deletedImages array if it doesn't exist yet
		if (!product.deletedImages) {
			product.deletedImages = []
		}

		// Mark image for deletion if it exists and isn't already in the array
		if (product.image) {
			// Check if the URL already exists in the array
			if (!product.deletedImages.includes(product.image)) {
				console.log(
					`Marking product image for deletion: ${product.image}`,
				)
				product.deletedImages.push(product.image)
			} else {
				console.log(
					`Product image URL already marked for deletion: ${product.image}`,
				)
			}
		}

		// Upload the image to S3
		const uploadedImageURL = await this.s3Service.uploadImage(
			image[0],
			s3Key,
		)

		// Update the product document with the image URL
		product.image = uploadedImageURL

		await product.save()

		return {
			message: 'Image uploaded successfully',
			data: uploadedImageURL,
		}
	}

	async deleteProductImage(user: UserType, productId: string): Promise<any> {
		if (!productId) {
			throw new BadRequestException('Product ID is required')
		}

		// Check if the product exists
		const product = await this.productModel.findById(productId)
		if (!product) {
			throw new NotFoundException(
				`Product with ID ${productId} not found`,
			)
		}

		// Check if the product is associated with the user || do not check for super admin
		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== product.supplier.toString()
		) {
			throw new BadRequestException(
				'Product is not associated with Supplier',
			)
		}

		// Check if image exists
		if (!product.image) {
			throw new BadRequestException('No image to delete')
		}

		// Delete the image from S3
		const key = product.image.split('/').pop()
		if (key) {
			await this.s3Service.deleteFile(key)
		} else {
			throw new BadRequestException('Invalid image key')
		}

		// Unset the image field from the product document
		await this.productModel.updateOne(
			{ _id: productId },
			{ $unset: { image: 1 } },
		)

		await product.save()

		return {
			message: 'Image deleted successfully',
		}
	}

	async findFiltered(
		classification?: ProductClassification,
		page: number = 1,
		limit: number = 10,
	): Promise<{
		products: Product[]
		total: number
		page: number
		limit: number
		pages: number
	}> {
		const query = classification ? { classification } : {}
		const skip = (page - 1) * limit

		const [products, total] = await Promise.all([
			this.productModel
				.find(query)
				.populate('section')
				.populate({
					path: 'supplier',
					select: '-createdAt -updatedAt -__v -fields',
				})
				.skip(skip)
				.limit(limit)
				.exec(),
			this.productModel.countDocuments(query),
		])

		return {
			products,
			total,
			page,
			limit,
			pages: Math.ceil(total / limit),
		}
	}
}
