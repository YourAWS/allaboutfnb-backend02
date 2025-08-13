"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const whatsapp_schema_1 = require("./schemas/whatsapp.schema");
const mail_service_1 = require("../mail/mail.service");
const supplier_service_1 = require("../supplier/supplier.service");
const users_schema_1 = require("../users/users.schema");
let WhatsappService = class WhatsappService {
    constructor(whatsappModel, mailService, supplierService, userModel) {
        this.whatsappModel = whatsappModel;
        this.mailService = mailService;
        this.supplierService = supplierService;
        this.userModel = userModel;
    }
    async create(createWhatsappDto) {
        const supplier = await this.supplierService.findOne(createWhatsappDto.supplier.toString());
        if (!supplier) {
            throw new common_1.HttpException('Supplier not found', 404);
        }
        const createdWhatsapp = new this.whatsappModel(createWhatsappDto);
        const emails = ['teamyouraws@gmail.com'];
        for (const email of emails) {
            await this.mailService.sendWhatsappDetailsToSupplierAndSuperAdmin({
                supplierName: supplier.name,
                queriedUserPhone: createWhatsappDto.phone,
                qureiedUserEmail: createWhatsappDto.email,
                superAdminEmail: email,
            });
        }
        return createdWhatsapp.save();
    }
};
WhatsappService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(whatsapp_schema_1.Whatsapp.name)),
    __param(3, (0, mongoose_1.InjectModel)(users_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mail_service_1.MailService,
        supplier_service_1.SupplierService,
        mongoose_2.Model])
], WhatsappService);
exports.WhatsappService = WhatsappService;
//# sourceMappingURL=whatsapp.service.js.map