"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DealModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const jwt_1 = require("@nestjs/jwt");
const s3_service_1 = require("../s3/s3.service");
const deal_schema_1 = require("./deal.schema");
const deal_controller_1 = require("./deal.controller");
const deal_service_1 = require("./deal.service");
const supplier_schema_1 = require("../supplier/supplier.schema");
const mail_module_1 = require("../mail/mail.module");
const users_schema_1 = require("../users/users.schema");
let DealModule = class DealModule {
};
DealModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: deal_schema_1.Deal.name, schema: deal_schema_1.DealSchema },
                { name: supplier_schema_1.Supplier.name, schema: supplier_schema_1.SupplierSchema },
                { name: users_schema_1.User.name, schema: users_schema_1.userSchema },
            ]),
            mail_module_1.MailModule,
        ],
        controllers: [deal_controller_1.DealController],
        providers: [deal_service_1.DealService, jwt_1.JwtService, s3_service_1.S3Service],
        exports: [deal_service_1.DealService],
    })
], DealModule);
exports.DealModule = DealModule;
//# sourceMappingURL=deal.module.js.map