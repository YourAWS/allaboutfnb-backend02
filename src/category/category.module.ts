import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { Category, CategorySchema } from './category.schema'
import { Supplier, SupplierSchema } from 'src/supplier/supplier.schema'
import {
	Subcategory,
	SubcategorySchema,
} from 'src/subcategory/subcategory.schema'
import { CategoryService } from './category.service'
import { CategoryController } from './category.controller'
import { JwtService } from '@nestjs/jwt'
import { S3Service } from 'src/s3/s3.service'

@Module({
	imports: [
		MongooseModule.forFeature([
			{ name: Supplier.name, schema: SupplierSchema },
			{ name: Category.name, schema: CategorySchema },
			{ name: Subcategory.name, schema: SubcategorySchema },
		]),
	],
	controllers: [CategoryController],
	providers: [CategoryService, JwtService, S3Service],
	exports: [CategoryService],
})
export class CategoryModule {}
