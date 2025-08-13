import {
	Controller,
	Get,
	Post,
	Put,
	Delete,
	Param,
	Body,
	UseGuards,
	UseInterceptors,
	UploadedFiles,
	Query,
} from '@nestjs/common'
import { CategoryService } from './category.service'
import { CreateCategoryDto } from './DTO/create-category.dto'
import { UpdateCategoryDto } from './DTO/update-category.dto'
import { Category } from './category.schema'
import { Roles } from 'src/auth/role.decorator'
import { ROLES } from 'src/auth/role.enum'
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard'
import { RolesGuard } from 'src/auth/role.guard'
import { FilesInterceptor } from '@nestjs/platform-express'
import { GetUser } from 'src/auth/get-user.decorator'
import { UserType } from 'src/users/types/user'

@Controller('category')
export class CategoryController {
	constructor(private readonly categoryService: CategoryService) {}

	@Roles([ROLES.SUPER_ADMIN])
	@Post()
	@UseGuards(JwtAuthGuard, RolesGuard)
	async create(
		@Body() createCategoryDto: CreateCategoryDto,
	): Promise<Category> {
		return this.categoryService.create(createCategoryDto)
	}

	@Get()
	async findAll(): Promise<Category[]> {
		return this.categoryService.findAll()
	}

	@Get('menu-dropdown')
	async getMenuDropdownCategories(): Promise<Partial<Category>[]> {
		return this.categoryService.getMenuDropdownCategories()
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Get(':id')
	async findOne(@Param('id') id: string): Promise<Category> {
		return this.categoryService.findOne(id)
	}

	@Get('name/:name')
	async findByName(@Param('name') name: string): Promise<Category> {
		return this.categoryService.findByName(name)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Put(':id')
	async update(
		@Param('id') id: string,
		@Body() updateCategoryDto: UpdateCategoryDto,
	): Promise<Category> {
		return this.categoryService.update(id, updateCategoryDto)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Delete(':id')
	async remove(@Param('id') id: string): Promise<Category> {
		return this.categoryService.remove(id)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post('categoryImage/:categoryId')
	@UseInterceptors(
		FilesInterceptor('image', 1, { limits: { fileSize: 6 * 1024 * 1024 } }),
	) // 'images' is the field name, 1 is the max count
	async uploadCategoryImage(
		@UploadedFiles() image: Express.Multer.File[],
		@GetUser() user: UserType,
		@Param('categoryId') categoryId: string,
	): Promise<any> {
		return await this.categoryService.uploadCategoryImage(
			image,
			user,
			categoryId,
		)
	}

	@Get('slug/:slug/suppliers')
	async getSuppliersBySlug(@Param('slug') slug: string): Promise<any[]> {
		return this.categoryService.findSuppliersBySlug(slug)
	}

	@Get('slug/:slug/suppliers/paginated')
	async getPaginatedSuppliersBySlug(
		@Param('slug') slug: string,
		@Query('page') page: number = 1,
		@Query('limit') limit: number = 12,
	): Promise<any[]> {
		return this.categoryService.findPaginatedSuppliersBySlug(
			slug,
			page,
			limit,
		)
	}
}
