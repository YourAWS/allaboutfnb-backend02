import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { Subcategory, SubcategorySchema } from './subcategory.schema'
import { Category, CategorySchema } from 'src/category/category.schema'
import { Supplier, SupplierSchema } from 'src/supplier/supplier.schema'
import { SubcategoryController } from './subcategory.controller'
import { SubcategoryService } from './subcategory.service'
import { JwtService } from '@nestjs/jwt'

@Module({
	imports: [
		MongooseModule.forFeature([
			{ name: Supplier.name, schema: SupplierSchema },
			{ name: Category.name, schema: CategorySchema },
			{ name: Subcategory.name, schema: SubcategorySchema },
		]),
	],
	controllers: [SubcategoryController],
	providers: [SubcategoryService, JwtService],
	exports: [SubcategoryService],
})
export class SubcategoryModule {}
