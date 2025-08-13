import { Module } from '@nestjs/common'
import { ProductController } from './product.controller'
import { ProductService } from './product.service'
import { MongooseModule } from '@nestjs/mongoose'
import { MailModule } from 'src/mail/mail.module'
import { Product, ProductSchema } from './schemas/product.schema'
import { Section, SectionSchema } from './schemas/section.schema'
import { JwtService } from '@nestjs/jwt'
import { S3Service } from 'src/s3/s3.service'
import { SectionController } from './section.controller'
import { SectionService } from './section.service'

@Module({
	imports: [
		MongooseModule.forFeature([
			{ name: Product.name, schema: ProductSchema },
			{ name: Section.name, schema: SectionSchema },
		]),
		MailModule,
	],
	controllers: [ProductController, SectionController],
	providers: [ProductService, SectionService, JwtService, S3Service],
	exports: [ProductService, SectionService, MongooseModule],
})
export class ProductModule {}
