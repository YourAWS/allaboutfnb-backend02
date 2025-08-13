import { Module } from '@nestjs/common'
import { FormsController } from './forms.controller'
import { FormsService } from './forms.service'
import { MailModule } from 'src/mail/mail.module'
import { MongooseModule } from '@nestjs/mongoose'
import { ContactUs, ContactUsSchema } from './schemas/contact-us.schema'
import { User, userSchema } from 'src/users/users.schema'
import { UsersModule } from 'src/users/users.module'
import { AddListing, AddListingSchema } from './schemas/add-listing.schema'

@Module({
	imports: [
		MongooseModule.forFeature([
			{ name: ContactUs.name, schema: ContactUsSchema },
			{ name: AddListing.name, schema: AddListingSchema },
			{ name: User.name, schema: userSchema },
		]),
		MailModule,
		UsersModule,
	],
	controllers: [FormsController],
	providers: [FormsService],
})
export class FormsModule {}
