import { Module } from '@nestjs/common'
import { S3Controller } from './s3.controller'
import { S3Service } from './s3.service'
import { JwtService } from '@nestjs/jwt'

@Module({
	controllers: [S3Controller],
	providers: [S3Service, JwtService],
	exports: [S3Service],
})
export class S3Module {}
