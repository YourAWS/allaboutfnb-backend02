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
import { DealService } from './deal.service'
import { Deal } from './deal.schema'
import { Roles } from 'src/auth/role.decorator'
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard'
import { RolesGuard } from 'src/auth/role.guard'
import { ROLES } from 'src/auth/role.enum'
import { CreateDealDto } from './dto/create-deal.dto'
import { UpdateDealDto } from './dto/update-deal.dto'
import { GetUser } from 'src/auth/get-user.decorator'
import { UserType } from 'src/users/types/user'
import { FilesInterceptor } from '@nestjs/platform-express'
import { RedeemDetailsDto } from './dto/redeem-details.dto'

@Controller('deal')
export class DealController {
	constructor(private readonly dealService: DealService) {}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post()
	async create(
		@Body() createDealDto: CreateDealDto,
		@GetUser() user: UserType,
	): Promise<Deal> {
		return this.dealService.create(createDealDto, user)
	}

	@Get()
	async findAll(): Promise<Deal[]> {
		return this.dealService.findAll()
	}

	@Get(':id')
	async findOne(@Param('id') id: string): Promise<Deal> {
		return this.dealService.findOne(id)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Put(':id')
	async update(
		@Param('id') id: string,
		@Body() updateDealDto: UpdateDealDto,
		@GetUser() user: UserType,
	): Promise<Deal> {
		return this.dealService.update(id, updateDealDto, user)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Delete(':id')
	async remove(
		@Param('id') id: string,
		@GetUser() user: UserType,
	): Promise<Deal> {
		return this.dealService.remove(id, user)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post('dealImage/:dealId')
	@UseInterceptors(
		FilesInterceptor('image', 1, { limits: { fileSize: 6 * 1024 * 1024 } }),
	) // 'images' is the field name, 1 is the max count
	async uploaddealImage(
		@UploadedFiles() image: Express.Multer.File[],
		@GetUser() user: UserType,
		@Param('dealId') dealId: string,
	): Promise<any> {
		return await this.dealService.uploadDealImage(image, user, dealId)
	}

	@Roles([ROLES.SUPER_ADMIN, ROLES.SUPPLIER])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Delete('dealImage/:dealId')
	async deletedealImage(
		@GetUser() user: UserType,
		@Param('dealId') dealId: string,
	): Promise<any> {
		return await this.dealService.deleteDealImage(user, dealId)
	}

	@UseGuards(JwtAuthGuard)
	@Post('redeem/:dealId')
	async redeemDeal(
		@GetUser() user: UserType,
		@Param('dealId') dealId: string,
		@Body() redeemDetails: RedeemDetailsDto,
	): Promise<any> {
		return await this.dealService.redeemDeal(user, dealId, redeemDetails)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post('approveDeal/:dealId')
	async approveDeal(@Param('dealId') dealId: string): Promise<any> {
		return await this.dealService.approveDeal(dealId)
	}
}
