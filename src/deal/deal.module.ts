import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { JwtService } from '@nestjs/jwt'
import { S3Service } from 'src/s3/s3.service'
import { Deal, DealSchema } from './deal.schema'
import { DealController } from './deal.controller'
import { DealService } from './deal.service'
import { Supplier, SupplierSchema } from 'src/supplier/supplier.schema'
import { MailModule } from 'src/mail/mail.module'
import { User, userSchema } from 'src/users/users.schema'

@Module({
	imports: [
		MongooseModule.forFeature([
			{ name: Deal.name, schema: DealSchema },
			{ name: Supplier.name, schema: SupplierSchema },
			{ name: User.name, schema: userSchema },
		]),
		MailModule,
	],
	controllers: [DealController],
	providers: [DealService, JwtService, S3Service],
	exports: [DealService],
})
export class DealModule {}
