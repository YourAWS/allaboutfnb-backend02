import {
	Body,
	Controller,
	Delete,
	FileTypeValidator,
	Get,
	MaxFileSizeValidator,
	ParseFilePipe,
	Post,
	UploadedFile,
	UseGuards,
	UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { JwtAuthGuard } from 'src/auth/strategies/jwt-auth.guard'
import { S3Service } from './s3.service'
import { RolesGuard } from 'src/auth/role.guard'
import { Roles } from 'src/auth/role.decorator'
import { ROLES } from 'src/auth/role.enum'

@Controller('s3')
export class S3Controller {
	constructor(private readonly s3Service: S3Service) {}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post('uploadImage')
	@UseInterceptors(FileInterceptor('file'))
	async uploadImage(
		@UploadedFile(
			new ParseFilePipe({
				validators: [
					new MaxFileSizeValidator({ maxSize: 10 * 1024 * 102400 }),
					new FileTypeValidator({
						fileType: 'image/*',
					}),
				],
			}),
		)
		file: Express.Multer.File,
	) {
		file.originalname = file.originalname.replace(/\s+/g, '_')
		return await this.s3Service.upload(
			file.originalname,
			file.buffer,
			file.mimetype,
		)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Get()
	async getFiles() {
		return await this.s3Service.listAllFiles()
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Post('deleteFile')
	@UseGuards(JwtAuthGuard)
	async deleteFile(@Body() key: string) {
		return await this.s3Service.deleteFile(key)
	}

	@Roles([ROLES.SUPER_ADMIN])
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Delete('deleteAllFiles')
	@UseGuards(JwtAuthGuard)
	async deleteAllFiles() {
		return await this.s3Service.deleteAllFiles()
	}
}
