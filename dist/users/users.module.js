"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const users_controller_1 = require("./users.controller");
const users_middleware_1 = require("./users.middleware");
const users_schema_1 = require("./users.schema");
const users_service_1 = require("./users.service");
const s3_service_1 = require("../s3/s3.service");
const jwt_1 = require("@nestjs/jwt");
const mail_module_1 = require("../mail/mail.module");
const usersForgot_schema_1 = require("./usersForgot.schema");
const usersBusiness_schema_1 = require("./usersBusiness.schema");
const supplier_module_1 = require("../supplier/supplier.module");
let UsersModule = class UsersModule {
    configure(consumer) {
        consumer.apply(users_middleware_1.UserMiddleware).forRoutes({
            path: 'users/create',
            method: common_1.RequestMethod.POST,
        });
    }
};
UsersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([{ name: users_schema_1.User.name, schema: users_schema_1.userSchema }]),
            mongoose_1.MongooseModule.forFeature([
                { name: usersForgot_schema_1.UserForgot.name, schema: usersForgot_schema_1.userForgotSchema },
            ]),
            mongoose_1.MongooseModule.forFeature([
                { name: usersBusiness_schema_1.UserBusiness.name, schema: usersBusiness_schema_1.userBusinessSchema },
            ]),
            mail_module_1.MailModule,
            supplier_module_1.SupplierModule,
        ],
        controllers: [users_controller_1.UsersController],
        providers: [users_service_1.UsersService, s3_service_1.S3Service, jwt_1.JwtService],
        exports: [users_service_1.UsersService],
    })
], UsersModule);
exports.UsersModule = UsersModule;
//# sourceMappingURL=users.module.js.map