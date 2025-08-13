import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { WhatsappController } from './whatsapp.controller'
import { WhatsappService } from './whatsapp.service'
import { Whatsapp, WhatsappSchema } from './schemas/whatsapp.schema'
import { MailModule } from 'src/mail/mail.module'
import { SupplierModule } from 'src/supplier/supplier.module'
import { User, userSchema } from 'src/users/users.schema'

@Module({
	imports: [
		MongooseModule.forFeature([
			{ name: Whatsapp.name, schema: WhatsappSchema },
			{ name: User.name, schema: userSchema },
		]),
		MailModule,
		SupplierModule,
	],
	controllers: [WhatsappController],
	providers: [WhatsappService],
})
export class WhatsappModule {}
