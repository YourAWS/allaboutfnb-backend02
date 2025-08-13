import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { Supplier, SupplierSchema } from './supplier.schema'
import { Category, CategorySchema } from 'src/category/category.schema'
import {
	Subcategory,
	SubcategorySchema,
} from 'src/subcategory/subcategory.schema'
import { SupplierController } from './supplier.controller'
import { SupplierService } from './supplier.service'
import { JwtService } from '@nestjs/jwt'
import { S3Service } from 'src/s3/s3.service'
import { Deal, DealSchema } from 'src/deal/deal.schema'
import { User, userSchema } from 'src/users/users.schema'
import { QuoteRequest, QuoteRequestSchema } from './quoteRequest.schema'
import { MailModule } from 'src/mail/mail.module'
import { Product, ProductSchema } from 'src/product/schemas/product.schema'
import { Section, SectionSchema } from 'src/product/schemas/section.schema'
import { ProductModule } from 'src/product/product.module'

@Module({
	imports: [
		MongooseModule.forFeature([
			{ name: Supplier.name, schema: SupplierSchema },
			{ name: Category.name, schema: CategorySchema },
			{ name: Subcategory.name, schema: SubcategorySchema },
			{ name: Deal.name, schema: DealSchema },
			{ name: User.name, schema: userSchema },
			{ name: QuoteRequest.name, schema: QuoteRequestSchema },
			{ name: Product.name, schema: ProductSchema },
			{ name: Section.name, schema: SectionSchema },
		]),
		MailModule,
		ProductModule,
	],
	controllers: [SupplierController],
	providers: [SupplierService, JwtService, S3Service],
	exports: [SupplierService],
})
export class SupplierModule {}
