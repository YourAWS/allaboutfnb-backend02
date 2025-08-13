import {
	Controller,
	Post,
	Body,
	UseGuards,
	Put,
	Param,
	Delete,
	Get,
	UseInterceptors,
	UploadedFiles,
	Query,
} from '@nestjs/common'
import { ProductService } from './product.service'
import {
	CreateProductDto,
	ProductClassification,
} from './dto/create-product.dto'
import { Roles } from 'src/auth/role.decorator'
import { ROLES } from 'src/auth/role.enum'
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard'
import { RolesGuard } from 'src/auth/role.guard'
import { GetUser } from 'src/auth/get-user.decorator'
import { UserType } from 'src/users/types/user'
import { UpdateProductDto } from './dto/update-product.dto'
import { FilesInterceptor } from '@nestjs/platform-express'

@Controller('product')
export class ProductController {
	constructor(private readonly productService: ProductService) {}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post()
	async createProduct(
		@Body() createProductDto: CreateProductDto,
		@GetUser() user: UserType,
	) {
		return this.productService.create(createProductDto, user)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Put(':id')
	async updateProduct(
		@Param('id') id: string,
		@Body() updateProductDto: UpdateProductDto,
		@GetUser() user: UserType,
	) {
		return this.productService.update(id, updateProductDto, user)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Delete(':id')
	async deleteProduct(@Param('id') id: string, @GetUser() user: UserType) {
		return this.productService.delete(id, user)
	}

	@Get()
	async getAllProducts() {
		return this.productService.findAll()
	}

	@Get('filter')
	async getFilteredProducts(
		@Query('classification') classification?: ProductClassification,
		@Query('page') page: number = 1,
		@Query('limit') limit: number = 10,
	) {
		return this.productService.findFiltered(classification, page, limit)
	}

	@Get(':id')
	async getProductById(@Param('id') id: string) {
		return this.productService.findById(id)
	}

	@Get('supplier/:supplierId')
	async getProductsBySupplier(@Param('supplierId') supplierId: string) {
		return this.productService.findBySupplier(supplierId)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post('image/:productId')
	@UseInterceptors(
		FilesInterceptor('image', 1, {
			limits: { fileSize: 10 * 1024 * 1024 },
		}),
	) // 'images' is the field name, 1 is the max count
	async uploadProductImage(
		@UploadedFiles() image: Express.Multer.File[],
		@GetUser() user: UserType,
		@Param('productId') productId: string,
	): Promise<any> {
		return await this.productService.uploadProductImage(
			image,
			user,
			productId,
		)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Delete('image/:productId')
	async deleteproductImage(
		@GetUser() user: UserType,
		@Param('productId') productId: string,
	): Promise<any> {
		return await this.productService.deleteProductImage(user, productId)
	}

	@Get('slug/:slug')
	async getProductBySlug(@Param('slug') slug: string) {
		return this.productService.findBySlug(slug)
	}
}
