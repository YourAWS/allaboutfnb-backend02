import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { MongooseModule } from '@nestjs/mongoose'
import { ScheduleModule } from '@nestjs/schedule'
import { UsersModule } from './users/users.module'
import { ConfigModule } from '@nestjs/config'
import { AuthModule } from './auth/auth.module'
import { S3Module } from './s3/s3.module'
import { ThrottlerModule } from '@nestjs/throttler'
import { CategoryModule } from './category/category.module'
import { SubcategoryModule } from './subcategory/subcategory.module'
import { SupplierModule } from './supplier/supplier.module'
import { MailModule } from './mail/mail.module'
import { DealModule } from './deal/deal.module'
import { WhatsappModule } from './whatsapp/whatsapp.module'
import { ProductModule } from './product/product.module'
import { FormsModule } from './forms/forms.module'
import { AnalyticsModule } from './analytics/analytics.module'

// // Load the environment variables
// const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];

// // Check if the incoming request's Origin matches any of the allowed URLs
// const isProd = allowedOrigins.includes(req.get('Origin') || '');

// // Set the MongoDB connection string based on whether it's prod or dev
// const MONGO_CONNECTION_STRING: string | undefined =
//     isProd ? process.env.MONGO_DB : process.env.MONGO_DB_DEV;

const MONGO_CONNECTION_STRING: string | undefined =
	process.env.ENVIRONMENT === 'production'
		? process.env.MONGO_DB
		: process.env.MONGO_DB_DEV

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
		}),
		ThrottlerModule.forRoot({
			ttl: 60,
			limit: 10,
		}),
		ScheduleModule.forRoot(),
		MongooseModule.forRoot(MONGO_CONNECTION_STRING ?? ''),
		UsersModule,
		AuthModule,
		S3Module,
		CategoryModule,
		SubcategoryModule,
		SupplierModule,
		MailModule,
		DealModule,
		WhatsappModule,
		ProductModule,
		FormsModule,
		AnalyticsModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
