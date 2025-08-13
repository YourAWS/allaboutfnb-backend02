import {
	Injectable,
	BadRequestException,
	NotFoundException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types } from 'mongoose'
import { Section, SectionDocument } from './schemas/section.schema'
import { CreateSectionDto, UpdateSectionDto } from './dto/section.dto'
import { UserType } from 'src/users/types/user'
import { ROLES } from 'src/auth/role.enum'
import { Product, ProductDocument } from './schemas/product.schema'

@Injectable()
export class SectionService {
	constructor(
		//@ts-ignore
		@InjectModel(Section.name)
		private readonly sectionModel: Model<SectionDocument>,

		//@ts-ignore
		@InjectModel(Product.name)
		private readonly productModel: Model<ProductDocument>,
	) {}

	async create(createSectionDto: CreateSectionDto, user: UserType) {
		const { supplier, name, products } = createSectionDto

		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== supplier.toString()
		) {
			throw new BadRequestException(
				'You are not allowed to create sections for other suppliers',
			)
		}

		// Convert supplier to ObjectId
		const supplierId = new Types.ObjectId(supplier)

		// Check if a section with the same name already exists for the same supplier
		const existingSection = await this.sectionModel
			.findOne({ name, supplier: supplierId })
			.exec()
		if (existingSection) {
			throw new BadRequestException(
				'A section with this name already exists for this supplier',
			)
		}

		const productObjectIds = products?.map((id) => new Types.ObjectId(id))

		// Fetch products owned by this supplier
		const ownedProducts = await this.productModel
			.find({ _id: { $in: productObjectIds }, supplier: supplierId })
			.distinct('_id') // Returns an array of product IDs
			.exec()

		// Filter out duplicate product IDs while ensuring only owned products are added
		const uniqueProductIds = Array.from(
			new Set(ownedProducts.map((id) => new Types.ObjectId(id))),
		)

		const section = new this.sectionModel({
			name,
			supplier: supplierId,
			products: uniqueProductIds,
		})

		await section.save()
		return section
	}

	async findAll(): Promise<Section[]> {
		return this.sectionModel
			.find()
			.populate('products')
			.populate({
				path: 'supplier',
				select: '-createdAt -updatedAt -__v -fields',
			})
			.exec()
	}

	async findById(id: string): Promise<Section | null> {
		const section = await this.sectionModel
			.findById(id)
			.populate('products')
			.populate({
				path: 'supplier',
				select: '-createdAt -updatedAt -__v -fields',
			})
			.exec()
		if (!section) {
			throw new NotFoundException(`Section with ID ${id} not found`)
		}
		return section
	}

	async update(
		id: string,
		updateSectionDto: UpdateSectionDto,
		user: UserType,
	): Promise<any> {
		const section = await this.sectionModel.findById(id)

		if (!section) {
			throw new NotFoundException(`Section with ID ${id} not found`)
		}

		// Check if the user is allowed to update this section
		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== section.supplier.toString()
		) {
			throw new BadRequestException(
				'You are not allowed to update this section',
			)
		}

		let updatedProducts = updateSectionDto.products

		if (updatedProducts) {
			// Convert product IDs to ObjectId and filter invalid IDs
			const productObjectIds = updatedProducts
				.filter((id) => Types.ObjectId.isValid(id)) // Ensure valid IDs
				.map((id) => new Types.ObjectId(id))

			// Fetch only products that belong to the supplier
			const ownedProducts = await this.productModel
				.find({
					_id: { $in: productObjectIds },
					supplier: section.supplier, // FIXED: Corrected supplier query
				})
				.distinct('_id')
				.exec()

			// Ensure only owned products are updated and remove duplicates
			updatedProducts = Array.from(new Set(ownedProducts))
		}

		const updatedSection = await this.sectionModel.findByIdAndUpdate(
			id,
			{ ...updateSectionDto, products: updatedProducts },
			{ new: true },
		)

		return updatedSection
	}

	async delete(id: string, user: UserType): Promise<{ message: string }> {
		const section = await this.sectionModel.findById(id)

		if (!section) {
			throw new NotFoundException(`Section with ID ${id} not found`)
		}

		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== section.supplier.toString()
		) {
			throw new BadRequestException(
				'You are not allowed to delete this section',
			)
		}

		await this.sectionModel.findByIdAndDelete(id)
		return { message: 'Section deleted successfully' }
	}

	async findBySupplierId(supplierId: string): Promise<Section[]> {
		return this.sectionModel
			.find({ supplier: new Types.ObjectId(supplierId) })
			.populate('products')
			.populate({
				path: 'supplier',
				select: '-createdAt -updatedAt -__v -fields',
			})
			.exec()
	}
}
