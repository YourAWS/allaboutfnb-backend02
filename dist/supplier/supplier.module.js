"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const supplier_schema_1 = require("./supplier.schema");
const category_schema_1 = require("../category/category.schema");
const subcategory_schema_1 = require("../subcategory/subcategory.schema");
const supplier_controller_1 = require("./supplier.controller");
const supplier_service_1 = require("./supplier.service");
const jwt_1 = require("@nestjs/jwt");
const s3_service_1 = require("../s3/s3.service");
const deal_schema_1 = require("../deal/deal.schema");
const users_schema_1 = require("../users/users.schema");
const quoteRequest_schema_1 = require("./quoteRequest.schema");
const mail_module_1 = require("../mail/mail.module");
const product_schema_1 = require("../product/schemas/product.schema");
const section_schema_1 = require("../product/schemas/section.schema");
const product_module_1 = require("../product/product.module");
let SupplierModule = class SupplierModule {
};
SupplierModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: supplier_schema_1.Supplier.name, schema: supplier_schema_1.SupplierSchema },
                { name: category_schema_1.Category.name, schema: category_schema_1.CategorySchema },
                { name: subcategory_schema_1.Subcategory.name, schema: subcategory_schema_1.SubcategorySchema },
                { name: deal_schema_1.Deal.name, schema: deal_schema_1.DealSchema },
                { name: users_schema_1.User.name, schema: users_schema_1.userSchema },
                { name: quoteRequest_schema_1.QuoteRequest.name, schema: quoteRequest_schema_1.QuoteRequestSchema },
                { name: product_schema_1.Product.name, schema: product_schema_1.ProductSchema },
                { name: section_schema_1.Section.name, schema: section_schema_1.SectionSchema },
            ]),
            mail_module_1.MailModule,
            product_module_1.ProductModule,
        ],
        controllers: [supplier_controller_1.SupplierController],
        providers: [supplier_service_1.SupplierService, jwt_1.JwtService, s3_service_1.S3Service],
        exports: [supplier_service_1.SupplierService],
    })
], SupplierModule);
exports.SupplierModule = SupplierModule;
//# sourceMappingURL=supplier.module.js.map