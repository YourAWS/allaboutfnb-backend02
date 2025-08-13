import {
	Controller,
	Get,
	Post,
	Put,
	Delete,
	Param,
	Body,
	UseGuards,
	Query,
} from '@nestjs/common'
import { SubcategoryService } from './subcategory.service'
import { CreateSubcategoryDto } from './dto/create-subcategory.dto'
import { UpdateSubcategoryDto } from './dto/update-subcategory.dto'
import { Subcategory } from './subcategory.schema'
import { Roles } from 'src/auth/role.decorator'
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard'
import { RolesGuard } from 'src/auth/role.guard'
import { ROLES } from 'src/auth/role.enum'

@Controller('subcategory')
export class SubcategoryController {
	constructor(private readonly subcategoryService: SubcategoryService) {}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post()
	async create(
		@Body() createSubcategoryDto: CreateSubcategoryDto,
	): Promise<Subcategory> {
		return this.subcategoryService.create(createSubcategoryDto)
	}

	@Get()
	async findAll(): Promise<Subcategory[]> {
		return this.subcategoryService.findAll()
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Get(':id')
	async findOne(@Param('id') id: string): Promise<Subcategory> {
		return this.subcategoryService.findOne(id)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Put(':id')
	async update(
		@Param('id') id: string,
		@Body() updateSubcategoryDto: UpdateSubcategoryDto,
	): Promise<Subcategory> {
		return this.subcategoryService.update(id, updateSubcategoryDto)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Delete(':id')
	async remove(@Param('id') id: string): Promise<Subcategory> {
		return this.subcategoryService.remove(id)
	}

	@Get('slug/:slug/suppliers')
	async getSuppliersBySlug(@Param('slug') slug: string): Promise<any[]> {
		return this.subcategoryService.findSuppliersBySlug(slug)
	}

	@Get('slug/:slug/suppliers/paginated')
	async getPaginatedSuppliersBySlug(
		@Param('slug') slug: string,
		@Query('page') page: number = 1,
		@Query('limit') limit: number = 10,
	): Promise<any[]> {
		return this.subcategoryService.findPaginatedSuppliersBySlug(
			slug,
			page,
			limit,
		)
	}
}
