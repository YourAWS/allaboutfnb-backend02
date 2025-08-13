import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Post,
	Put,
	Query,
	UseGuards,
	UsePipes,
	ValidationPipe,
	Headers,
	UseInterceptors,
	UploadedFiles,
} from '@nestjs/common'
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard'

import { createUserDto } from './DTO/createUsers.dto'
import { updateUserDto } from './DTO/updateUser.dto'
import { UsersService } from './users.service'
import { Roles } from 'src/auth/role.decorator'
import { RolesGuard } from 'src/auth/role.guard'
import { ROLES } from 'src/auth/role.enum'
import { ChangePasswordDto } from './DTO/changePassword.dto'
import { GetUser } from 'src/auth/get-user.decorator'
import { ResetPasswordDto } from './DTO/resetPassword.dto'
import { ForgotPasswordDto } from './DTO/forgotPassword.dto'
import { CreateUserBusinessDto } from './DTO/createUserBusiness.dto'
import { UserType } from './types/user'
import { FilesInterceptor } from '@nestjs/platform-express'
import { UpdateBusinessApprovalDto } from './DTO/updateUserBusiness.dto'

@Controller('user')
export class UsersController {
	constructor(private readonly UserService: UsersService) {}

	@Post('/register')
	// @UseGuards(JwtAuthGuard)
	@UsePipes(ValidationPipe)
	async createUser(@Body() userData: createUserDto): Promise<createUserDto> {
		return await this.UserService.createUser(userData)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@UsePipes(ValidationPipe)
	@Post('/createUserSuperAdmin')
	async createUserSuperAdmin(
		@Body() userData: createUserDto,
	): Promise<createUserDto> {
		return await this.UserService.createUserSuperAdmin(userData)
	}

	@Get('/get/:id')
	@UseGuards(JwtAuthGuard)
	async findOne(@Param('id') id: string): Promise<any> {
		return await this.UserService.findOne(id)
	}

	@Get('/id/:id')
	@UseGuards(JwtAuthGuard)
	async findById(@Param('id') id: string): Promise<any> {
		return await this.UserService.findById(id)
	}

	@Put('/update/:email')
	@UseGuards(JwtAuthGuard)
	async updateUser(
		@Param('email') email: string,
		@Body() updateData: Partial<updateUserDto>,
	): Promise<updateUserDto> {
		return await this.UserService.updateUser(email, updateData)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@Get('/all')
	@UseGuards(JwtAuthGuard, RolesGuard)
	async findAll(): Promise<any> {
		return await this.UserService.findAll()
	}

	@Roles([ROLES.SUPER_ADMIN])
	@Get('/allPaginated')
	@UseGuards(JwtAuthGuard, RolesGuard)
	async findPaginated(
		@Query('page') page: string,
		@Query('limit') limit: string,
	): Promise<any> {
		if (!page || !limit) {
			return {
				message: 'Page and limit are required',
				status: 400,
			}
		}

		const pageNumber = Number(page)
		const limitNumber = Number(limit)

		if (
			isNaN(pageNumber) ||
			isNaN(limitNumber) ||
			!Number.isInteger(pageNumber) ||
			!Number.isInteger(limitNumber)
		) {
			return {
				message: 'Invalid page or limit',
				status: 400,
			}
		}

		return await this.UserService.findPaginated(pageNumber, limitNumber)
	}

	// Move this BEFORE the @Delete(':email') route
	@Roles([ROLES.SUPER_ADMIN])
	@Delete('business/:id')  // ← More specific route should come first
	@UseGuards(JwtAuthGuard, RolesGuard)
	async deleteBusinessById(@Param('id') id: string): Promise<any> {
		return await this.UserService.deleteBusinessById(id)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@Delete(':email')
	@UseGuards(JwtAuthGuard)
	async deleteUser(@Param('email') email: string): Promise<any> {
		return await this.UserService.deleteUser(email)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@Get('findByEmail')
	@UseGuards(JwtAuthGuard)
	async findByEmail(@Query('email') email: string): Promise<any> {
		return await this.UserService.findByEmail(email)
	}

	@Post('approveUser/:token')
	async approveUser(
		@Param('token') token: string,
		@Headers('authorization') authorizationHeader: string,
	): Promise<any> {
		return await this.UserService.approveUser(token, authorizationHeader)
	}

	@Post('changePassword')
	@UseGuards(JwtAuthGuard)
	async changePassword(
		@Body() changePasswordData: ChangePasswordDto,
		@GetUser() user: UserType,
	): Promise<any> {
		return await this.UserService.changePassword(changePasswordData, user)
	}

	@Post('forgotPassword')
	async forgotPassword(
		@Body() ForgotPasswordData: ForgotPasswordDto,
	): Promise<any> {
		return await this.UserService.forgotPassword(ForgotPasswordData)
	}

	@Post('resetPassword')
	async resetPassword(
		@Body() resetPasswordData: ResetPasswordDto,
	): Promise<any> {
		return await this.UserService.resetPassword(resetPasswordData)
	}

	@Post('business')
	@UseGuards(JwtAuthGuard)
	async createBusiness(
		@Body() businessData: CreateUserBusinessDto,
		@GetUser() user: UserType,
	): Promise<any> {
		return await this.UserService.createBusiness(businessData, user)
	}

	@Post('businessImages')
	@UseGuards(JwtAuthGuard)
	@UseInterceptors(
		FilesInterceptor('images', 2, {
			limits: { fileSize: 6 * 1024 * 1024 },
		}),
	) // 'images' is the field name, 2 is the max count
	async uploadBusinessImages(
		@UploadedFiles() images: Express.Multer.File[],
		@GetUser() user: UserType,
	): Promise<any> {
		return await this.UserService.uploadBusinessImages(images, user)
	}

	@Post('businessImages/delete')
	@UseGuards(JwtAuthGuard)
	async deleteBusinessImages(@GetUser() user: UserType): Promise<any> {
		return await this.UserService.deleteBusinessImages(user)
	}

	@Put('business')
	@UseGuards(JwtAuthGuard)
	async updateBusiness(
		@Body() businessData: Partial<CreateUserBusinessDto>,
		@GetUser() user: UserType,
	): Promise<any> {
		return await this.UserService.updateBusiness(businessData, user)
	}

	@Get('business')
	@UseGuards(JwtAuthGuard)
	async getBusiness(@GetUser() user: UserType): Promise<any> {
		return await this.UserService.getBusiness(user)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@Get('business/all')
	async getAllBusiness(): Promise<any> {
		return await this.UserService.getAllBusiness()
	}

	@Roles([ROLES.SUPER_ADMIN])
	@Post(`attachSupplier`)
	@UseGuards(JwtAuthGuard, RolesGuard)
	async attachSupplierToUser(
		@Body('supplierId') supplierId: string,
		@Body('userId') userId: string,
	): Promise<any> {
		return await this.UserService.attachSupplierToUser(supplierId, userId)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@Post(`detachSupplier`)
	@UseGuards(JwtAuthGuard, RolesGuard)
	async detachSupplierFromUser(
		@Body('supplierId') supplierId: string,
		@Body('userId') userId: string,
	): Promise<any> {
		return await this.UserService.detachSupplierFromUser(supplierId, userId)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@Put('business/:id/approve')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles(ROLES.SUPER_ADMIN)
	async approveBusinessById(
		@Param('id') id: string,
		@Body() approvalData: UpdateBusinessApprovalDto,
	): Promise<any> {
		return await this.UserService.approveBusinessById(
			id,
			approvalData.isApproved,
		)
	}
}
