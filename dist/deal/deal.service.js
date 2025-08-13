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
exports.DealService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const deal_schema_1 = require("./deal.schema");
const s3_service_1 = require("../s3/s3.service");
const role_enum_1 = require("../auth/role.enum");
const supplier_schema_1 = require("../supplier/supplier.schema");
const mail_service_1 = require("../mail/mail.service");
const users_schema_1 = require("../users/users.schema");
const uuid_1 = require("uuid");
let DealService = class DealService {
    constructor(dealModel, supplierModel, userModel, s3Service, mailService) {
        this.dealModel = dealModel;
        this.supplierModel = supplierModel;
        this.userModel = userModel;
        this.s3Service = s3Service;
        this.mailService = mailService;
    }
    async create(createDealDto, user) {
        var _a;
        let isSupplier = false;
        if (user.role.includes(role_enum_1.ROLES.SUPPLIER)) {
            isSupplier = true;
        }
        const supplier = await this.supplierModel.findById(createDealDto.supplier);
        if (!supplier) {
            throw new common_1.NotFoundException('Supplier not found');
        }
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== createDealDto.supplier.toString()) {
            throw new common_1.BadRequestException('Deal is not associated with Supplier');
        }
        if (supplier && supplier.deals && supplier.deals.length >= 3) {
            throw new common_1.BadRequestException('Maximum 3 deals allowed per supplier');
        }
        const { name, description, isApproved, isFeatured } = createDealDto;
        const createdDeal = new this.dealModel({
            name,
            description,
            supplier: supplier._id,
            isApproved: isSupplier ? false : isApproved,
            isFeatured,
        });
        const savedDeal = await createdDeal.save();
        await this.supplierModel.updateOne({ _id: createDealDto.supplier }, { $push: { deals: savedDeal._id } });
        if (isSupplier) {
            const superAdmins = await this.userModel.find({
                role: role_enum_1.ROLES.SUPER_ADMIN,
            });
            const emails = superAdmins.map((admin) => admin.username);
            for (const email of emails) {
                this.mailService.sendDealCreatedBySupplierToSuperAdmin({
                    supplierName: supplier.name,
                    dealName: name,
                    superAdminEmail: email,
                });
            }
        }
        return savedDeal;
    }
    async findAll() {
        return this.dealModel.find().populate('supplier').exec();
    }
    async findOne(id) {
        const deal = await this.dealModel.findById(id).exec();
        if (!deal) {
            throw new common_1.HttpException('Deal not found', common_1.HttpStatus.NOT_FOUND);
        }
        return deal;
    }
    async update(id, updateDealDto, user) {
        var _a;
        const updatedDeal = await this.dealModel
            .findByIdAndUpdate(id, updateDealDto, { new: true })
            .exec();
        if (!updatedDeal) {
            throw new common_1.HttpException('Deal not found', common_1.HttpStatus.NOT_FOUND);
        }
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== updatedDeal.supplier.toString()) {
            throw new common_1.BadRequestException('Deal is not associated with Supplier');
        }
        return updatedDeal;
    }
    async remove(id, user) {
        var _a;
        const deletedDeal = await this.dealModel.findByIdAndRemove(id).exec();
        if (!deletedDeal) {
            throw new common_1.HttpException('Deal not found', common_1.HttpStatus.NOT_FOUND);
        }
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== deletedDeal.supplier.toString()) {
            throw new common_1.BadRequestException('Deal is not associated with Supplier');
        }
        if (deletedDeal.image) {
            const key = deletedDeal.image.split('/').pop();
            if (key) {
                await this.s3Service.deleteFile(key);
            }
        }
        await this.supplierModel.updateOne({ _id: deletedDeal.supplier }, { $pull: { deals: id } });
        return deletedDeal;
    }
    async uploadDealImage(image, user, dealId) {
        var _a;
        if (!user) {
            throw new common_1.UnauthorizedException('Unauthorized | User not authenticated');
        }
        if (!image) {
            throw new common_1.BadRequestException('Image is required');
        }
        if (!image[0].mimetype.startsWith('image')) {
            throw new common_1.BadRequestException('Invalid image file');
        }
        if (!dealId) {
            throw new common_1.BadRequestException('Deal ID is required');
        }
        const existingDeal = await this.dealModel.findById(dealId);
        if (!existingDeal) {
            throw new common_1.NotFoundException(`Deal with ID ${dealId} not found`);
        }
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== existingDeal.supplier.toString()) {
            throw new common_1.BadRequestException('Deal is not associated with Supplier');
        }
        const supplier = await this.supplierModel.findById(existingDeal.supplier);
        if (!supplier) {
            throw new common_1.NotFoundException('Supplier not found');
        }
        const dealIndex = supplier.deals
            ? supplier.deals.indexOf(existingDeal._id)
            : -1;
        if (dealIndex === -1) {
            throw new common_1.NotFoundException('Deal not found in supplier deals array');
        }
        const randomID = await (0, uuid_1.v4)();
        const s3Key = `deal-${dealIndex + 1}-${existingDeal._id}-${randomID}`;
        if (!existingDeal.deletedImages) {
            existingDeal.deletedImages = [];
        }
        if (existingDeal.image) {
            if (!existingDeal.deletedImages.includes(existingDeal.image)) {
                console.log(`Marking deal image for deletion: ${existingDeal.image}`);
                existingDeal.deletedImages.push(existingDeal.image);
            }
            else {
                console.log(`Deal image URL already marked for deletion: ${existingDeal.image}`);
            }
        }
        const uploadedImageURL = await this.s3Service.uploadImage(image[0], s3Key);
        existingDeal.image = uploadedImageURL;
        await existingDeal.save();
        return {
            message: 'Image uploaded successfully',
            data: uploadedImageURL,
        };
    }
    async deleteDealImage(user, dealId) {
        var _a;
        if (!user) {
            throw new common_1.UnauthorizedException('Unauthorized | User not authenticated');
        }
        if (!dealId) {
            throw new common_1.BadRequestException('Deal ID is required');
        }
        const deal = await this.dealModel.findById(dealId);
        if (!deal) {
            throw new common_1.NotFoundException(`Deal with ID ${dealId} not found`);
        }
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== deal.supplier.toString()) {
            throw new common_1.BadRequestException('Deal is not associated with Supplier');
        }
        if (!deal.image) {
            throw new common_1.BadRequestException('No image to delete');
        }
        const key = deal.image.split('/').pop();
        if (key) {
            await this.s3Service.deleteFile(key);
        }
        else {
            throw new common_1.BadRequestException('Invalid image key');
        }
        await this.dealModel.updateOne({ _id: dealId }, { $unset: { image: 1 } });
        await deal.save();
        return {
            message: 'Image deleted successfully',
        };
    }
    async redeemDeal(user, dealId, redeemDetails) {
        if (!user) {
            throw new common_1.UnauthorizedException('Unauthorized | User not authenticated');
        }
        if (!dealId) {
            throw new common_1.BadRequestException('Deal ID is required');
        }
        const deal = await this.dealModel.findById(dealId);
        if (!deal) {
            throw new common_1.NotFoundException(`Deal with ID ${dealId} not found`);
        }
        const superAdmins = await this.userModel.find({
            role: role_enum_1.ROLES.SUPER_ADMIN,
        });
        const emails = superAdmins.map((admin) => admin.username);
        const supplier = await this.supplierModel.findById(deal.supplier);
        if (deal.supplier) {
            if (supplier) {
                const user = await this.userModel.findById(supplier.user);
                if (user) {
                    emails.push(user.username);
                }
            }
        }
        for (const email of emails) {
            this.mailService.sendRedeemDetailsToSupplierAndSuperAdmin(email, supplier ? supplier.name : '', deal.name, redeemDetails.email, redeemDetails.phone);
        }
        if (!user.isApproved) {
            throw new common_1.BadRequestException('User is not approved | Please check signup email to get approved');
        }
        await this.mailService.sendRedeemDetailsToUser(redeemDetails.email, supplier ? supplier.name : '');
        if (!deal.redeemDetails) {
            deal.redeemDetails = [];
        }
        deal.redeemDetails.push({
            email: redeemDetails.email,
            phone: redeemDetails.phone,
            redeemedUser: user._id,
        });
        await deal.save();
        return {
            message: 'Deal redeemed successfully',
        };
    }
    async approveDeal(dealId) {
        if (!dealId) {
            throw new common_1.BadRequestException('Deal ID is required');
        }
        const deal = await this.dealModel.findById(dealId);
        if (!deal) {
            throw new common_1.NotFoundException(`Deal with ID ${dealId} not found`);
        }
        if (deal.isApproved) {
            throw new common_1.BadRequestException('Deal is already approved');
        }
        deal.isApproved = true;
        await deal.save();
        return {
            message: 'Deal approved successfully',
        };
    }
};
DealService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(deal_schema_1.Deal.name)),
    __param(1, (0, mongoose_1.InjectModel)(supplier_schema_1.Supplier.name)),
    __param(2, (0, mongoose_1.InjectModel)(users_schema_1.User.name)),
    __param(3, (0, common_1.Inject)(s3_service_1.S3Service)),
    __param(4, (0, common_1.Inject)(mail_service_1.MailService)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        s3_service_1.S3Service,
        mail_service_1.MailService])
], DealService);
exports.DealService = DealService;
//# sourceMappingURL=deal.service.js.map