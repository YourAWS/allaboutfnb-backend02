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
exports.FormsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const contact_us_schema_1 = require("./schemas/contact-us.schema");
const mail_service_1 = require("../mail/mail.service");
const users_schema_1 = require("../users/users.schema");
const role_enum_1 = require("../auth/role.enum");
const add_listing_schema_1 = require("./schemas/add-listing.schema");
let FormsService = class FormsService {
    constructor(contactUsModel, userModel, addListingModel, mailService) {
        this.contactUsModel = contactUsModel;
        this.userModel = userModel;
        this.addListingModel = addListingModel;
        this.mailService = mailService;
    }
    async createContactUs(createContactUsDto) {
        const contactUsEntry = new this.contactUsModel(createContactUsDto);
        const superAdmins = await this.userModel.find({
            role: role_enum_1.ROLES.SUPER_ADMIN,
        });
        const emails = superAdmins.map((admin) => admin.username);
        for (const email of emails) {
            await this.mailService.sendContactUsEmail({
                superAdminEmail: email,
                name: createContactUsDto.name,
                email: createContactUsDto.email,
                phone: createContactUsDto.phone,
                subject: createContactUsDto.subject,
                message: createContactUsDto.message,
            });
        }
        return contactUsEntry.save();
    }
    async createAddListing(createAddListingDto) {
        const addListingEntry = new this.addListingModel(createAddListingDto);
        const superAdmins = await this.userModel.find({
            role: role_enum_1.ROLES.SUPER_ADMIN,
        });
        const emails = superAdmins.map((admin) => admin.username);
        for (const email of emails) {
            await this.mailService.sendAddListingEmail(Object.assign({ superAdminEmail: email }, createAddListingDto));
        }
        return addListingEntry.save();
    }
};
FormsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(contact_us_schema_1.ContactUs.name)),
    __param(1, (0, mongoose_1.InjectModel)(users_schema_1.User.name)),
    __param(2, (0, mongoose_1.InjectModel)(add_listing_schema_1.AddListing.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mail_service_1.MailService])
], FormsService);
exports.FormsService = FormsService;
//# sourceMappingURL=forms.service.js.map