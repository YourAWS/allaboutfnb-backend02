import {
	MiddlewareConsumer,
	Module,
	NestModule,
	RequestMethod,
} from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { UsersController } from './users.controller'
import { UserMiddleware } from './users.middleware'
import { User, userSchema } from './users.schema'
import { UsersService } from './users.service'
import { S3Service } from 'src/s3/s3.service'
import { JwtService } from '@nestjs/jwt'
import { MailModule } from 'src/mail/mail.module'
import { UserForgot, userForgotSchema } from './usersForgot.schema'
import { UserBusiness, userBusinessSchema } from './usersBusiness.schema'
import { SupplierModule } from 'src/supplier/supplier.module'

@Module({
	imports: [
		MongooseModule.forFeature([{ name: User.name, schema: userSchema }]),
		MongooseModule.forFeature([
			{ name: UserForgot.name, schema: userForgotSchema },
		]),
		MongooseModule.forFeature([
			{ name: UserBusiness.name, schema: userBusinessSchema },
		]),
		MailModule,
		SupplierModule,
	],
	controllers: [UsersController],
	providers: [UsersService, S3Service, JwtService],
	exports: [UsersService],
})
export class UsersModule implements NestModule {
	configure(consumer: MiddlewareConsumer) {
		consumer.apply(UserMiddleware).forRoutes({
			path: 'users/create',
			method: RequestMethod.POST,
		})
	}
}
