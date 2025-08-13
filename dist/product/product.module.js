"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductModule = void 0;
const common_1 = require("@nestjs/common");
const product_controller_1 = require("./product.controller");
const product_service_1 = require("./product.service");
const mongoose_1 = require("@nestjs/mongoose");
const mail_module_1 = require("../mail/mail.module");
const product_schema_1 = require("./schemas/product.schema");
const section_schema_1 = require("./schemas/section.schema");
const jwt_1 = require("@nestjs/jwt");
const s3_service_1 = require("../s3/s3.service");
const section_controller_1 = require("./section.controller");
const section_service_1 = require("./section.service");
let ProductModule = class ProductModule {
};
ProductModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: product_schema_1.Product.name, schema: product_schema_1.ProductSchema },
                { name: section_schema_1.Section.name, schema: section_schema_1.SectionSchema },
            ]),
            mail_module_1.MailModule,
        ],
        controllers: [product_controller_1.ProductController, section_controller_1.SectionController],
        providers: [product_service_1.ProductService, section_service_1.SectionService, jwt_1.JwtService, s3_service_1.S3Service],
        exports: [product_service_1.ProductService, section_service_1.SectionService, mongoose_1.MongooseModule],
    })
], ProductModule);
exports.ProductModule = ProductModule;
//# sourceMappingURL=product.module.js.map