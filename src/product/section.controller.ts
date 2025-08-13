import {
	Controller,
	Post,
	Body,
	UseGuards,
	Put,
	Param,
	Delete,
	Get,
} from '@nestjs/common'
import { SectionService } from './section.service'
import { CreateSectionDto, UpdateSectionDto } from './dto/section.dto'
import { Roles } from 'src/auth/role.decorator'
import { ROLES } from 'src/auth/role.enum'
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard'
import { RolesGuard } from 'src/auth/role.guard'
import { GetUser } from 'src/auth/get-user.decorator'
import { UserType } from 'src/users/types/user'

@Controller('section')
export class SectionController {
	constructor(private readonly sectionService: SectionService) {}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post()
	async createSection(
		@Body() createSectionDto: CreateSectionDto,
		@GetUser() user: UserType,
	) {
		return this.sectionService.create(createSectionDto, user)
	}

	@Get()
	async getAllSections() {
		return this.sectionService.findAll()
	}

	@Get(':id')
	async getSectionById(@Param('id') id: string) {
		return this.sectionService.findById(id)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Put(':id')
	async updateSection(
		@Param('id') id: string,
		@Body() updateSectionDto: UpdateSectionDto,
		@GetUser() user: UserType,
	) {
		return this.sectionService.update(id, updateSectionDto, user)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Delete(':id')
	async deleteSection(@Param('id') id: string, @GetUser() user: UserType) {
		return this.sectionService.delete(id, user)
	}
	@Get('supplier/:supplierId')
	async getSectionsBySupplier(@Param('supplierId') supplierId: string) {
		return this.sectionService.findBySupplierId(supplierId)
	}
}
