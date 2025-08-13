import {
	Controller,
	Get,
	Post,
	Body,
	UseGuards,
	Param,
	Delete,
	Put,
	UseInterceptors,
	UploadedFiles,
} from '@nestjs/common'
import { SupplierService } from './supplier.service'
import { Supplier } from './supplier.schema'
import { Roles } from 'src/auth/role.decorator'
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard'
import { RolesGuard } from 'src/auth/role.guard'
import { ROLES } from 'src/auth/role.enum'
import { CreateSupplierDto } from './dto/create-supplier.dto'
import { UpdateSupplierDto } from './dto/update-supplier.dto'
import { GetUser } from 'src/auth/get-user.decorator'
import { UserType } from 'src/users/types/user'
import { FilesInterceptor } from '@nestjs/platform-express'
import { CreateQuoteRequestDto } from './dto/create-quote-request.dto'

@Controller('supplier')
export class SupplierController {
	constructor(private readonly supplierService: SupplierService) {}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post()
	async create(
		@Body() createSupplierDto: CreateSupplierDto,
	): Promise<Supplier> {
		return this.supplierService.create(createSupplierDto)
	}

	@Get()
	async findAll(): Promise<Supplier[]> {
		return this.supplierService.findAll()
	}

	@Get(':id')
	async findOne(@Param('id') id: string): Promise<Supplier> {
		return this.supplierService.findOne(id)
	}

	@Get('/name/:name')
	async findByName(@Param('name') id: string): Promise<Supplier> {
		return this.supplierService.findByName(id)
	}

	@Get('/slug/:slug')
	async findBySlug(@Param('slug') slug: string): Promise<Supplier> {
		return this.supplierService.findBySlug(slug)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Put(':id')
	async update(
		@Param('id') id: string,
		@Body() updateSubcategoryDto: UpdateSupplierDto,
		@GetUser() user: UserType,
	): Promise<Supplier> {
		return this.supplierService.update(id, updateSubcategoryDto, user)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Delete(':id')
	async remove(@Param('id') id: string): Promise<Supplier> {
		return this.supplierService.remove(id)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post('supplierBannerImage/:supplierId')
	@UseInterceptors(
		FilesInterceptor('image', 1, { limits: { fileSize: 6 * 1024 * 1024 } }),
	) // 'images' is the field name, 1 is the max count
	async uploadSupplierBannerImage(
		@UploadedFiles() image: Express.Multer.File[],
		@GetUser() user: UserType,
		@Param('supplierId') supplierId: string,
	): Promise<any> {
		return await this.supplierService.uploadSupplierImage(
			image,
			user,
			supplierId,
			'banner',
		)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post('supplierLogoImage/:supplierId')
	@UseInterceptors(
		FilesInterceptor('image', 1, { limits: { fileSize: 6 * 1024 * 1024 } }),
	) // 'images' is the field name, 1 is the max count
	async uploadSupplierLogoImage(
		@UploadedFiles() image: Express.Multer.File[],
		@GetUser() user: UserType,
		@Param('supplierId') supplierId: string,
	): Promise<any> {
		return await this.supplierService.uploadSupplierImage(
			image,
			user,
			supplierId,
			'logo',
		)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Delete('supplierBannerImage/:supplierId')
	async deleteSupplierBannerImage(
		@GetUser() user: UserType,
		@Param('supplierId') supplierId: string,
	): Promise<any> {
		return await this.supplierService.deleteSupplierImage(
			user,
			supplierId,
			'banner',
		)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Delete('supplierLogoImage/:supplierId')
	async deleteSupplierLogoImage(
		@GetUser() user: UserType,
		@Param('supplierId') supplierId: string,
	): Promise<any> {
		return await this.supplierService.deleteSupplierImage(
			user,
			supplierId,
			'logo',
		)
	}

	@Post('quoteRequest')
	async createQuoteRequest(
		@Body() quoteRequestData: CreateQuoteRequestDto,
	): Promise<any> {
		return await this.supplierService.createQuoteRequest(quoteRequestData)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@Post('check-expiring-suppliers')
	async triggerCronJob() {
		return this.supplierService.checkExpiringSuppliersAndSendNotifications()
	}

	@Roles([ROLES.SUPER_ADMIN])
	@Put(':id/draft')
	async setSupplierDraftStatus(
		@Param('id') id: string,
		@Body('isDraft') isDraft: boolean,
	) {
		return this.supplierService.updateDraftStatus(id, isDraft)
	}
}
