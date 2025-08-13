"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const mongoose_1 = require("@nestjs/mongoose");
const schedule_1 = require("@nestjs/schedule");
const users_module_1 = require("./users/users.module");
const config_1 = require("@nestjs/config");
const auth_module_1 = require("./auth/auth.module");
const s3_module_1 = require("./s3/s3.module");
const throttler_1 = require("@nestjs/throttler");
const category_module_1 = require("./category/category.module");
const subcategory_module_1 = require("./subcategory/subcategory.module");
const supplier_module_1 = require("./supplier/supplier.module");
const mail_module_1 = require("./mail/mail.module");
const deal_module_1 = require("./deal/deal.module");
const whatsapp_module_1 = require("./whatsapp/whatsapp.module");
const product_module_1 = require("./product/product.module");
const forms_module_1 = require("./forms/forms.module");
const analytics_module_1 = require("./analytics/analytics.module");
const MONGO_CONNECTION_STRING = process.env.ENVIRONMENT === 'production'
    ? process.env.MONGO_DB
    : process.env.MONGO_DB_DEV;
let AppModule = class AppModule {
};
AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            throttler_1.ThrottlerModule.forRoot({
                ttl: 60,
                limit: 10,
            }),
            schedule_1.ScheduleModule.forRoot(),
            mongoose_1.MongooseModule.forRoot(MONGO_CONNECTION_STRING !== null && MONGO_CONNECTION_STRING !== void 0 ? MONGO_CONNECTION_STRING : ''),
            users_module_1.UsersModule,
            auth_module_1.AuthModule,
            s3_module_1.S3Module,
            category_module_1.CategoryModule,
            subcategory_module_1.SubcategoryModule,
            supplier_module_1.SupplierModule,
            mail_module_1.MailModule,
            deal_module_1.DealModule,
            whatsapp_module_1.WhatsappModule,
            product_module_1.ProductModule,
            forms_module_1.FormsModule,
            analytics_module_1.AnalyticsModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
exports.AppModule = AppModule;
//# sourceMappingURL=app.module.js.map