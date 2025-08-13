import {
	Injectable,
	HttpException,
	HttpStatus,
	Inject,
	UnauthorizedException,
	BadRequestException,
	NotFoundException,
} from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Deal, DealDocument } from './deal.schema'
import { CreateDealDto } from './dto/create-deal.dto'
import { UpdateDealDto } from './dto/update-deal.dto'
import { UserType } from 'src/users/types/user'
import { S3Service } from 'src/s3/s3.service'
import { ROLES } from 'src/auth/role.enum'
import { RedeemDetailsDto } from './dto/redeem-details.dto'
import { Supplier, SupplierDocument } from 'src/supplier/supplier.schema'
import { MailService } from 'src/mail/mail.service'
import { User, userDocument } from 'src/users/users.schema'
import { v4 as uuidv4 } from 'uuid'

@Injectable()
export class DealService {
	constructor(
		//@ts-ignore
		@InjectModel(Deal.name)
		private dealModel: Model<DealDocument>,
		//@ts-ignore
		@InjectModel(Supplier.name)
		private supplierModel: Model<SupplierDocument>,
		//@ts-ignore
		@InjectModel(User.name)
		private userModel: Model<userDocument>,

		@Inject(S3Service) private readonly s3Service: S3Service,
		@Inject(MailService) private readonly mailService: MailService,
	) {}

	async create(createDealDto: CreateDealDto, user: UserType): Promise<Deal> {
		let isSupplier = false
		if (user.role.includes(ROLES.SUPPLIER)) {
			isSupplier = true
		}

		// Check if the supplier exists
		const supplier = await this.supplierModel.findById(
			createDealDto.supplier,
		)

		if (!supplier) {
			throw new NotFoundException('Supplier not found')
		}

		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== createDealDto.supplier.toString()
		) {
			throw new BadRequestException(
				'Deal is not associated with Supplier',
			)
		}

		// Check how many deals the supplier has
		if (supplier && supplier.deals && supplier.deals.length >= 3) {
			throw new BadRequestException(
				'Maximum 3 deals allowed per supplier',
			)
		}

		const { name, description, isApproved, isFeatured } = createDealDto

		const createdDeal = new this.dealModel({
			name,
			description,
			supplier: supplier._id,
			isApproved: isSupplier ? false : isApproved,
			isFeatured,
		})

		const savedDeal = await createdDeal.save()

		// Associate the deal with the supplier
		await this.supplierModel.updateOne(
			{ _id: createDealDto.supplier },
			{ $push: { deals: savedDeal._id } },
		)

		// send notification email to super admin if supplier creates the deal.
		if (isSupplier) {
			// Find all users with the role SUPER_ADMIN
			//const superAdmins = await this.userModel.find({
			//	role: ROLES.SUPER_ADMIN,
			//})

			// Collect all email addresses of super admin
			//const emails = superAdmins.map((admin) => admin.username)
			
			const emails = ['jacent@allaboutfnb.sg','teamyouraws@gmail.com']

			for (const email of emails) {
				this.mailService.sendDealCreatedBySupplierToSuperAdmin({
					supplierName: supplier.name,
					dealName: name,
					superAdminEmail: email,
				})
			}
		}

		return savedDeal
	}

	async findAll(): Promise<Deal[]> {
		return this.dealModel.find().populate('supplier').exec()
	}

	async findOne(id: string): Promise<Deal> {
		const deal = await this.dealModel.findById(id).exec()
		if (!deal) {
			throw new HttpException('Deal not found', HttpStatus.NOT_FOUND)
		}
		return deal
	}

	async update(
		id: string,
		updateDealDto: UpdateDealDto,
		user: UserType,
	): Promise<Deal> {
		const updatedDeal = await this.dealModel
			.findByIdAndUpdate(id, updateDealDto, { new: true })
			.exec()
		if (!updatedDeal) {
			throw new HttpException('Deal not found', HttpStatus.NOT_FOUND)
		}
		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== updatedDeal.supplier.toString()
		) {
			throw new BadRequestException(
				'Deal is not associated with Supplier',
			)
		}
		return updatedDeal
	}

	async remove(id: string, user: UserType): Promise<Deal> {
		const deletedDeal = await this.dealModel.findByIdAndRemove(id).exec()
		if (!deletedDeal) {
			throw new HttpException('Deal not found', HttpStatus.NOT_FOUND)
		}

		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== deletedDeal.supplier.toString()
		) {
			throw new BadRequestException(
				'Deal is not associated with Supplier',
			)
		}

		// Delete the image from S3 if it exists
		if (deletedDeal.image) {
			const key = deletedDeal.image.split('/').pop()
			if (key) {
				await this.s3Service.deleteFile(key)
			}
		}

		// Pull the deal from the supplier's deals array
		await this.supplierModel.updateOne(
			{ _id: deletedDeal.supplier },
			{ $pull: { deals: id } },
		)

		return deletedDeal
	}

	async uploadDealImage(
		image: Express.Multer.File[],
		user: UserType,
		dealId: string,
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

		if (!dealId) {
			throw new BadRequestException('Deal ID is required')
		}

		// Check if the deal exists
		const existingDeal = await this.dealModel.findById(dealId)
		if (!existingDeal) {
			throw new NotFoundException(`Deal with ID ${dealId} not found`)
		}

		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== existingDeal.supplier.toString()
		) {
			throw new BadRequestException(
				'Deal is not associated with Supplier',
			)
		}

		const supplier = await this.supplierModel.findById(
			existingDeal.supplier,
		)

		if (!supplier) {
			throw new NotFoundException('Supplier not found')
		}

		// Find the index of the deal in the supplier's deals array
		const dealIndex = supplier.deals
			? supplier.deals.indexOf(existingDeal._id)
			: -1

		if (dealIndex === -1) {
			throw new NotFoundException(
				'Deal not found in supplier deals array',
			)
		}

		const randomID: any = await uuidv4()
		const s3Key = `deal-${dealIndex + 1}-${existingDeal._id}-${randomID}`

		// Check if image already exists then delete the existing image
		// if (existingDeal.image) {
		// 	const dealImageUrl = new URL(existingDeal.image)
		// 	const dealImageKey = dealImageUrl.pathname.substring(1)
		// 	const deleteFile = await this.s3Service.deleteFile(dealImageKey)
		// }

		if (!existingDeal.deletedImages) {
			existingDeal.deletedImages = []
		}

		if (existingDeal.image) {
			// Check if the URL already exists in the array
			if (!existingDeal.deletedImages.includes(existingDeal.image)) {
				console.log(
					`Marking deal image for deletion: ${existingDeal.image}`,
				)
				existingDeal.deletedImages.push(existingDeal.image)
			} else {
				console.log(
					`Deal image URL already marked for deletion: ${existingDeal.image}`,
				)
			}
		}

		// Upload the image to S3
		const uploadedImageURL = await this.s3Service.uploadImage(
			image[0],
			s3Key,
		)

		// Update the deal document with the image URL
		existingDeal.image = uploadedImageURL

		await existingDeal.save()

		return {
			message: 'Image uploaded successfully',
			data: uploadedImageURL,
		}
	}

	async deleteDealImage(user: UserType, dealId: string): Promise<any> {
		if (!user) {
			throw new UnauthorizedException(
				'Unauthorized | User not authenticated',
			)
		}

		if (!dealId) {
			throw new BadRequestException('Deal ID is required')
		}

		// Check if the deal exists
		const deal = await this.dealModel.findById(dealId)
		if (!deal) {
			throw new NotFoundException(`Deal with ID ${dealId} not found`)
		}

		// Check if the deal is associated with the user || do not check for super admin

		if (
			user.role === ROLES.SUPPLIER &&
			user?.supplier?.toString() !== deal.supplier.toString()
		) {
			throw new BadRequestException(
				'Deal is not associated with Supplier',
			)
		}

		// Check if image exists
		if (!deal.image) {
			throw new BadRequestException('No image to delete')
		}

		// Delete the image from S3
		const key = deal.image.split('/').pop()
		if (key) {
			await this.s3Service.deleteFile(key)
		} else {
			throw new BadRequestException('Invalid image key')
		}

		// Unset the image field from the deal document
		await this.dealModel.updateOne(
			{ _id: dealId },
			{ $unset: { image: 1 } },
		)

		await deal.save()

		return {
			message: 'Image deleted successfully',
		}
	}

	async redeemDeal(
		user: UserType,
		dealId: string,
		redeemDetails: RedeemDetailsDto,
	): Promise<any> {
		if (!user) {
			throw new UnauthorizedException(
				'Unauthorized | User not authenticated',
			)
		}

		if (!dealId) {
			throw new BadRequestException('Deal ID is required')
		}

		// Check if the deal exists
		const deal = await this.dealModel.findById(dealId)
		if (!deal) {
			throw new NotFoundException(`Deal with ID ${dealId} not found`)
		}

		// Find all users with the role SUPER_ADMIN
		const superAdmins = await this.userModel.find({
			role: ROLES.SUPER_ADMIN,
		})

		// Collect all email addresses of super admin
		const emails = superAdmins.map((admin) => admin.username)
		const supplier = await this.supplierModel.findById(deal.supplier)

		// get email of supplier
		if (deal.supplier) {
			if (supplier) {
				const user = await this.userModel.findById(supplier.user)
				if (user) {
					emails.push(user.username)
				}
			}
		}

		for (const email of emails) {
			this.mailService.sendRedeemDetailsToSupplierAndSuperAdmin(
				email,
				supplier ? supplier.name : '',
				deal.name,
				redeemDetails.email,
				redeemDetails.phone,
			)
		}

		if (!user.isApproved) {
			throw new BadRequestException(
				'User is not approved | Please check signup email to get approved',
			)
		}

		// send redemption details to the entered email
		await this.mailService.sendRedeemDetailsToUser(
			redeemDetails.email,
			supplier ? supplier.name : '',
		)

		// Initialize redeemDetails array if it doesn't exist
		if (!deal.redeemDetails) {
			deal.redeemDetails = []
		}

		// Add new redeem details to the array
		deal.redeemDetails.push({
			email: redeemDetails.email,
			phone: redeemDetails.phone,
			redeemedUser: user._id,
		})

		await deal.save()

		return {
			message: 'Deal redeemed successfully',
		}
	}

	async approveDeal(dealId: string): Promise<any> {
		if (!dealId) {
			throw new BadRequestException('Deal ID is required')
		}

		// Check if the deal exists
		const deal = await this.dealModel.findById(dealId)
		if (!deal) {
			throw new NotFoundException(`Deal with ID ${dealId} not found`)
		}

		if (deal.isApproved) {
			throw new BadRequestException('Deal is already approved')
		}

		deal.isApproved = true

		await deal.save()

		return {
			message: 'Deal approved successfully',
		}
	}
}
