import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { ContactUs, ContactUsDocument } from './schemas/contact-us.schema'
import { CreateContactUsDto } from './dto/create-contact-us.dto'
import { MailService } from 'src/mail/mail.service'
import { User, userDocument } from 'src/users/users.schema'
import { ROLES } from 'src/auth/role.enum'
import { CreateAddListingDto } from './dto/create-add-listing.dto'
import { AddListing, AddListingDocument } from './schemas/add-listing.schema'

@Injectable()
export class FormsService {
	constructor(
		//@ts-ignore
		@InjectModel(ContactUs.name)
		private contactUsModel: Model<ContactUsDocument>,
		//@ts-ignore
		@InjectModel(User.name)
		private userModel: Model<userDocument>,
		//@ts-ignore
		@InjectModel(AddListing.name)
		private addListingModel: Model<AddListingDocument>,
		private readonly mailService: MailService,
	) {}

	async createContactUs(
		createContactUsDto: CreateContactUsDto,
	): Promise<ContactUs> {
		const contactUsEntry = new this.contactUsModel(createContactUsDto)

		// Find all users with the role SUPER_ADMIN
		const superAdmins = await this.userModel.find({
			role: ROLES.SUPER_ADMIN,
		})

		const emails = superAdmins.map((admin) => admin.username)

		for (const email of emails) {
			await this.mailService.sendContactUsEmail({
				superAdminEmail: email,
				name: createContactUsDto.name,
				email: createContactUsDto.email,
				phone: createContactUsDto.phone,
				subject: createContactUsDto.subject,
				message: createContactUsDto.message,
			})
		}
		return contactUsEntry.save()
	}

	async createAddListing(
		createAddListingDto: CreateAddListingDto,
	): Promise<any> {
		const addListingEntry = new this.addListingModel(createAddListingDto)

		// Find all users with the role SUPER_ADMIN
		const superAdmins = await this.userModel.find({
			role: ROLES.SUPER_ADMIN,
		})

		const emails = superAdmins.map((admin) => admin.username)

		for (const email of emails) {
			await this.mailService.sendAddListingEmail({
				superAdminEmail: email,
				...createAddListingDto,
			})
		}
		return addListingEntry.save()
	}
}
