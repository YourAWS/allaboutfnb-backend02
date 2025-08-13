import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import * as bcrypt from 'bcrypt'
import { v4 as uuidv4 } from 'uuid'

import { createUserDto } from './DTO/createUsers.dto'
import { updateUserDto } from './DTO/updateUser.dto'
import { User, userDocument } from './users.schema'
import { S3Service } from 'src/s3/s3.service'
import { MailService } from 'src/mail/mail.service'
import { ChangePasswordDto } from './DTO/changePassword.dto'
import { ResetPasswordDto } from './DTO/resetPassword.dto'
import { UserForgot, userForgotDocument } from './usersForgot.schema'
import { ForgotPasswordDto } from './DTO/forgotPassword.dto'
import { UserBusiness, userBusinessDocument } from './usersBusiness.schema'
import { CreateUserBusinessDto } from './DTO/createUserBusiness.dto'
import { UserType } from './types/user'
import { SupplierService } from 'src/supplier/supplier.service'
import { ROLES } from 'src/auth/role.enum'

@Injectable()
export class UsersService {
	constructor(
		// @ts-ignore
		@InjectModel(User.name) private userModel: Model<userDocument>,
		// @ts-ignore
		@InjectModel(UserForgot.name)
		private userForgotModel: Model<userForgotDocument>,
		// @ts-ignore
		@InjectModel(UserBusiness.name)
		private userBusinessModel: Model<userBusinessDocument>,
		@Inject(SupplierService)
		private readonly supplierService: SupplierService,
		@Inject(S3Service) private readonly s3Service: S3Service,
		private mailService: MailService,
	) {}

	async createUser(createUserDto: createUserDto): Promise<User> {
		const userExists = await this.findOne(createUserDto?.username)

		if (userExists) {
			throw new HttpException(
				'Account already exists',
				HttpStatus.BAD_REQUEST,
			)
		}

		const salt = await bcrypt.genSalt()
		createUserDto.password = await bcrypt.hash(createUserDto.password, salt)

		const token = uuidv4()
		const approvalTokenURL = `${createUserDto?.origin}/api/approveUser/${token}`
		createUserDto.approvalToken = token
		createUserDto.approvalTokenURL = approvalTokenURL

		const createUser = await new this.userModel(createUserDto)

		await this.mailService.sendUserConfirmation(
			createUser,
			approvalTokenURL,
		)
		return createUser.save()
	}

	async findOne(
		username: string,
		selectPassword = false,
	): Promise<userDocument | null> {
		try {
			if (selectPassword) {
				return this.userModel
					.findOne({ username: username })
					.select('+password')
					.exec()
			}
			return this.userModel.findOne({ username: username }).exec()
		} catch (error) {
			console.error('Error fetching user:', error)
			return null // Or throw an error, depending on your error handling strategy
		}
	}

	async findById(id: string): Promise<any> {
		try {
			return this.userModel.findById(id)
		} catch (error) {
			console.error('Error fetching user:', error)
		}
	}

	async updateUser(email: string, updateData: any): Promise<updateUserDto> {
		// Define allowed fields
		const allowedFields = [
			'firstName',
			'lastName',
			'phoneNumber',
			'country',
			'city',
			'streetAddress',
			'postalCode',
		]

		// Filter updateData to only include allowed fields
		const filteredData = Object.keys(updateData)
			.filter((key) => allowedFields.includes(key))
			.reduce((obj: any, key: any) => {
				obj[key] = updateData[key]
				return obj
			}, {} as Partial<updateUserDto>)

		const userUpdate: any = await this.userModel
			.findOneAndUpdate(
				{ username: email }, // Query by email
				{ $set: filteredData },
				{ new: true },
			)
			.select('-password')

		return userUpdate
	}

	async findAll(): Promise<User[]> {
		return this.userModel.find().sort({ createdAt: -1 }).select('-password')
	}

	async findByEmail(email: string): Promise<User> {
		const user = await this.userModel.findOne({ username: email })
		if (!user) {
			throw new HttpException('User not found', HttpStatus.NOT_FOUND)
		}
		return user
	}

	async findPaginated(page: number, limit: number): Promise<User[]> {
		const skip = (page - 1) * limit
		return this.userModel
			.find()
			.sort({ createdAt: -1 })
			.skip(skip)
			.limit(limit)
			.select('-password')
	}

	async deleteUser(email: string): Promise<any> {
		// Find the user first
		const user = await this.userModel.findOne({ username: email })

		if (!user) {
			throw new HttpException('User not found', HttpStatus.NOT_FOUND)
		}

		// Delete associated business entry
		await this.userBusinessModel.deleteOne({ user: user._id })

		// Delete user
		return this.userModel.findOneAndDelete({ username: email })
	}

	async approveUser(
		token: string,
		authorizationHeader: string,
	): Promise<any> {
		const bearerToken = authorizationHeader?.split(' ')[1]
		if (!bearerToken || bearerToken !== process.env.BACKEND_API_KEY) {
			throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED)
		}

		const user = await this.userModel.findOne({ approvalToken: token })
		if (!user) {
			throw new HttpException('User not found', HttpStatus.NOT_FOUND)
		}
		if (user.isApproved) {
			throw new HttpException('User already approved', HttpStatus.OK)
		}
		user.isApproved = true
		return user.save()
	}

	async changePassword(
		ChangePasswordDto: ChangePasswordDto,
		user: UserType,
	): Promise<any> {
		const { oldPassword, newPassword, newPasswordConfirm } =
			ChangePasswordDto

		const existingUser = await this.userModel
			.findOne({ username: user.username })
			.select('+password')
		if (!existingUser) {
			throw new HttpException('User not found', HttpStatus.NOT_FOUND)
		}

		const isMatch = await bcrypt.compare(oldPassword, existingUser.password)
		if (!isMatch) {
			throw new HttpException(
				'Old password is incorrect',
				HttpStatus.BAD_REQUEST,
			)
		}

		if (newPassword !== newPasswordConfirm) {
			throw new HttpException(
				'New passwords do not match',
				HttpStatus.BAD_REQUEST,
			)
		}

		const salt = await bcrypt.genSalt()
		const hashedNewPassword = await bcrypt.hash(newPassword, salt)

		existingUser.password = hashedNewPassword
		await existingUser.save()

		return 'Password changed successfully'
	}

	async forgotPassword(ForgotPasswordDto: ForgotPasswordDto): Promise<any> {
		const { email } = ForgotPasswordDto
		const user = await this.userModel.findOne({ username: email })
		if (!user) {
			throw new HttpException('User not found', HttpStatus.NOT_FOUND)
		}
		const token = uuidv4()
		const tokenURL = `${process.env.FRONTEND_URL}/en/reset-password?token=${token}`
		await new this.userForgotModel({
			email,
			token,
			tokenURL,
		}).save()
		await this.mailService.sendPasswordReset(user, tokenURL)
		return 'Reset Token has been generated and sent to the E-mail.'
	}

	async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<any> {
		const { token, newPassword } = resetPasswordDto
		const userForgot = await this.userForgotModel.findOne({ token })
		if (!userForgot) {
			throw new HttpException('Token not found', HttpStatus.NOT_FOUND)
		}
		if (userForgot.isUsed) {
			throw new HttpException(
				'Token already used',
				HttpStatus.BAD_REQUEST,
			)
		}
		const user = await this.userModel.findOne({
			username: userForgot.email,
		})
		if (!user) {
			throw new HttpException('User not found', HttpStatus.NOT_FOUND)
		}
		const salt = await bcrypt.genSalt()
		const hashedNewPassword = await bcrypt.hash(newPassword, salt)
		user.password = hashedNewPassword
		await user.save()
		userForgot.isUsed = true
		await userForgot.save()
		return 'Password reset successfully'
	}

	async createBusiness(
		businessData: CreateUserBusinessDto,
		user: UserType,
	): Promise<any> {
		if (!user) {
			throw new HttpException('User not found', HttpStatus.NOT_FOUND)
		}

		const existingBusiness = await this.userBusinessModel
			.findOne({ user: user._id })
			.exec()

		if (existingBusiness) {
			Object.assign(existingBusiness, businessData)
			await existingBusiness.save()
			return existingBusiness
		} else {
			const business = new this.userBusinessModel(businessData)
			business.user = user._id
			business.isApproved = false // Set default value to false
			await business.save()

			// Notify super admins
			await this.notifySuperAdminsAboutNewBusiness(business, user)

			return business
		}
	}

	private async notifySuperAdminsAboutNewBusiness(
		business: UserBusiness,
		user: UserType,
	): Promise<void> {
		const superAdmins = await this.userModel.find({
			role: ROLES.SUPER_ADMIN,
		})

		const emails = superAdmins.map((admin) => admin.username)

		for (const email of emails) {
			this.mailService.sendBusinessCreatedToSuperAdmin({
				businessName: business.name,
				superAdminEmail: email,
				userEmail: user.username,
			})
		}
	}

	async uploadBusinessImages(
		images: Express.Multer.File[],
		user: UserType,
	): Promise<any> {
		const foundUser = await this.userModel.findById(user._id).exec()

		if (!foundUser) {
			throw new HttpException('User not found', HttpStatus.NOT_FOUND)
		}

		if (!images || images.length === 0) {
			throw new HttpException(
				'No images provided',
				HttpStatus.BAD_REQUEST,
			)
		}

		const existingBusiness = await this.userBusinessModel
			.findOne({ user: user._id })
			.exec()

		if (!existingBusiness) {
			throw new HttpException(
				'User does not have a business account',
				HttpStatus.NOT_FOUND,
			)
		}

		const imageUrls = await this.s3Service.uploadImages(
			images,
			`userBusiness-${existingBusiness._id}`,
		)

		existingBusiness.images = imageUrls
		await existingBusiness.save()

		return existingBusiness
	}

	async deleteBusinessImages(user: UserType): Promise<any> {
		const foundUser = await this.userModel.findById(user._id).exec()

		if (!foundUser) {
			throw new HttpException('User not found', HttpStatus.NOT_FOUND)
		}

		const existingBusiness = await this.userBusinessModel
			.findOne({ user: user._id })
			.exec()

		if (!existingBusiness) {
			throw new HttpException(
				'User does not have a business account',
				HttpStatus.NOT_FOUND,
			)
		}

		try {
			if (existingBusiness.images && existingBusiness.images.length > 0) {
				const imageKeys = existingBusiness.images.map(
					(imageUrl: string) => {
						const urlParts = imageUrl.split('/')
						return urlParts[urlParts.length - 1]
					},
				)
				await this.s3Service.deleteImages(imageKeys)
			}
		} catch (error) {
			console.error('Error deleting images in S3:', error)
		}

		existingBusiness.images = []
		await existingBusiness.save()

		return existingBusiness
	}

	async updateBusiness(businessData: any, user: UserType): Promise<any> {
		if (!user) {
			throw new HttpException('User not found', HttpStatus.NOT_FOUND)
		}

		// Check if the user already has a business account
		const existingBusiness = await this.userBusinessModel
			.findOne({ user: user._id })
			.exec()
		if (!existingBusiness) {
			throw new HttpException(
				'User does not have a business account',
				HttpStatus.NOT_FOUND,
			)
		}

		// Update the existing business with the new data
		const updatedBusiness = await this.userBusinessModel
			.findByIdAndUpdate(
				existingBusiness._id,
				{ $set: businessData },
				{ new: true, runValidators: true },
			)
			.exec()

		return updatedBusiness
	}

	async getBusiness(user: UserType): Promise<any> {
		if (!user) {
			throw new HttpException('User not found', HttpStatus.NOT_FOUND)
		}

		// Check if the user already has a business account
		const existingBusiness = await this.userBusinessModel
			.findOne({ user: user._id })
			.populate('user') // Populate user details
			.exec()

		if (!existingBusiness) {
			return {
				statusCode: HttpStatus.NOT_FOUND,
				message: 'Business account does not exist. Please create one',
			}
		}

		return existingBusiness
	}

	async getAllBusiness(): Promise<any> {
		return this.userBusinessModel
			.find()
			.populate('user') // Populate user details
			.exec()
	}

	async approveBusinessById(id: string, isApproved: boolean): Promise<any> {
		const business = await this.userBusinessModel.findById(id).exec()

		if (!business) {
			throw new HttpException('Business not found', HttpStatus.NOT_FOUND)
		}

		business.isApproved = isApproved
		await business.save()

		// If approved, send an email notification
		if (isApproved) {
			const user = await this.userModel.findById(business.user).exec()
			if (user) {
				this.mailService.sendBusinessApprovalNotification(
					user.username,
					business.name,
				)
			}
		}

		return business
	}

	async getBusinessById(id: string): Promise<any> {
		const business = await this.userBusinessModel
			.findById(id)
			.populate('user') // Populate user details
			.exec()

		if (!business) {
			throw new HttpException('Business not found', HttpStatus.NOT_FOUND)
		}

		return business
	}

	async createUserSuperAdmin(user: createUserDto): Promise<User> {
		const userExists = await this.findOne(user?.username)

		if (userExists) {
			throw new HttpException(
				'Account already exists',
				HttpStatus.BAD_REQUEST,
			)
		}

		const salt = await bcrypt.genSalt()
		user.password = await bcrypt.hash(user.password, salt)

		const createUser = await new this.userModel(user)

		return createUser.save()
	}

	async attachSupplierToUser(
		supplierId: string,
		userId: string,
	): Promise<any> {
		try {
			const user = await this.userModel.findById(userId).exec()

			if (!user) {
				throw new HttpException('User not found', HttpStatus.NOT_FOUND)
			}
			const supplier: any = await this.supplierService.findOne(supplierId)
			if (supplier.user) {
				throw new HttpException(
					`Supplier already associated with a user ${supplier?.user?.username}`,
					HttpStatus.CONFLICT,
				)
			}

			try {
				await this.supplierService.attachUserToSupplier(
					user._id.toString(),
					supplierId,
				)
			} catch (err) {
				console.log('Error', JSON.stringify(err))
			}

			user.supplier = new this.userModel.base.Types.ObjectId(supplierId)
			user.role = 'supplier'

			await user.save()

			return { user }
		} catch (err) {
			console.log('Error', JSON.stringify(err))
			throw err
		}
	}

	async detachSupplierFromUser(
		supplierId: string,
		userId: string,
	): Promise<any> {
		try {
			const user = await this.userModel.findById(userId).exec()

			if (!user) {
				throw new HttpException('User not found', HttpStatus.NOT_FOUND)
			}

			if (!user.supplier || user.supplier.toString() !== supplierId) {
				throw new HttpException(
					'Supplier not associated with user',
					HttpStatus.BAD_REQUEST,
				)
			}

			await this.userModel.updateOne(
				{ _id: userId },
				{ $unset: { supplier: 1 } },
			)

			try {
				await this.supplierService.detachUserFromSupplier(supplierId)
			} catch (err) {
				console.log('Error', JSON.stringify(err))
			}

			user.role = 'customer'

			await user.save()

			return { user }
		} catch (err) {
			console.log('Error', JSON.stringify(err))
			throw err
		}
	}
	async deleteBusinessById(
		id: string
	): Promise<any> {
		const business = await this.userBusinessModel.findById(id).exec()

		if (!business) {
			throw new HttpException('Business not found', HttpStatus.NOT_FOUND)
		}

		// Delete associated images from S3 if they exist
		try {
			if (business.images && business.images.length > 0) {
				const imageKeys = business.images.map((imageUrl: string) => {
					const urlParts = imageUrl.split('/')
					return urlParts[urlParts.length - 1]
				})
				await this.s3Service.deleteImages(imageKeys)
			}
		} catch (error) {
			console.error('Error deleting images from S3:', error)
			// Continue with business deletion even if image deletion fails
		}

		// Delete the business record
		await this.userBusinessModel.findByIdAndDelete(id).exec()

		return { message: 'Business deleted successfully' }
	}
}
