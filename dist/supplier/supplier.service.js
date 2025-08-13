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
var SupplierService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const supplier_schema_1 = require("./supplier.schema");
const category_schema_1 = require("../category/category.schema");
const subcategory_schema_1 = require("../subcategory/subcategory.schema");
const role_enum_1 = require("../auth/role.enum");
const s3_service_1 = require("../s3/s3.service");
const users_schema_1 = require("../users/users.schema");
const deal_schema_1 = require("../deal/deal.schema");
const uuid_1 = require("uuid");
const quoteRequest_schema_1 = require("./quoteRequest.schema");
const mail_service_1 = require("../mail/mail.service");
const product_schema_1 = require("../product/schemas/product.schema");
const section_schema_1 = require("../product/schemas/section.schema");
const schedule_1 = require("@nestjs/schedule");
let SupplierService = SupplierService_1 = class SupplierService {
    constructor(supplierModel, categoryModel, subcategoryModel, userModel, dealModel, s3Service, quoteRequestModel, productModel, sectionModel, mailService) {
        this.supplierModel = supplierModel;
        this.categoryModel = categoryModel;
        this.subcategoryModel = subcategoryModel;
        this.userModel = userModel;
        this.dealModel = dealModel;
        this.s3Service = s3Service;
        this.quoteRequestModel = quoteRequestModel;
        this.productModel = productModel;
        this.sectionModel = sectionModel;
        this.mailService = mailService;
        this.logger = new common_1.Logger(SupplierService_1.name);
    }
    async create(createSupplierDto) {
        const { name, categories, subcategories, location, excerpt, map, description, call, whatsapp, wechat, accoldatedsAndCertification, fields, expiryDate, slug, isOverseasSupplier, isFeatured, } = createSupplierDto;
        const session = await this.supplierModel.db.startSession();
        session.startTransaction();
        try {
            const existingSupplierName = await this.supplierModel
                .findOne({ name })
                .session(session);
            if (existingSupplierName) {
                throw new common_1.BadRequestException(`Supplier with name ${name} already exists`);
            }
            const existingSupplierSlug = await this.supplierModel
                .findOne({ slug })
                .session(session);
            if (existingSupplierSlug) {
                throw new common_1.BadRequestException(`Supplier with slug ${slug} already exists`);
            }
            if (categories && categories.length > 0) {
                for (const categoryId of categories) {
                    const categoryExists = await this.categoryModel
                        .exists({ _id: categoryId })
                        .session(session);
                    if (!categoryExists) {
                        throw new common_1.NotFoundException(`Category with ID ${categoryId} not found`);
                    }
                }
            }
            if (subcategories && subcategories.length > 0) {
                for (const subcategoryId of subcategories) {
                    const subcategoryExists = await this.subcategoryModel
                        .exists({ _id: subcategoryId })
                        .session(session);
                    if (!subcategoryExists) {
                        throw new common_1.NotFoundException(`Subcategory with ID ${subcategoryId} not found`);
                    }
                }
            }
            let expiryDateFormatted;
            if (expiryDate) {
                expiryDateFormatted = new Date(expiryDate);
            }
            const createdSupplier = new this.supplierModel({
                name,
                categories,
                subcategories,
                location,
                excerpt,
                map,
                description,
                call,
                whatsapp,
                wechat,
                accoldatedsAndCertification,
                fields,
                expiryDate: expiryDateFormatted,
                slug,
                isOverseasSupplier,
                isFeatured,
            });
            const supplier = await createdSupplier.save({ session });
            if (categories && categories.length > 0) {
                await this.categoryModel.updateMany({ _id: { $in: categories } }, { $addToSet: { suppliers: supplier._id } }, { session });
            }
            if (subcategories && subcategories.length > 0) {
                await this.subcategoryModel.updateMany({ _id: { $in: subcategories } }, { $addToSet: { suppliers: supplier._id } }, { session });
            }
            await session.commitTransaction();
            session.endSession();
            return supplier;
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }
    async findAll() {
        return this.supplierModel
            .find()
            .populate({
            path: 'categories',
            select: '-subcategories -createdAt -updatedAt -__v',
        })
            .populate({
            path: 'subcategories',
            select: '-createdAt -updatedAt -__v',
        })
            .populate({
            path: 'deals',
            select: '-createdAt -updatedAt -__v',
        })
            .populate({
            path: 'user',
            select: '-createdAt -updatedAt -__v',
        })
            .exec();
    }
    async findOne(id) {
        const supplier = await this.supplierModel
            .findById(id)
            .populate({
            path: 'categories',
            select: '-subcategories -createdAt -updatedAt -__v',
        })
            .populate({
            path: 'subcategories',
            select: '-createdAt -updatedAt -__v',
        })
            .populate({
            path: 'categories',
            select: '-subcategories -createdAt -updatedAt -__v',
        })
            .populate({
            path: 'deals',
            select: '-createdAt -updatedAt -__v',
        })
            .populate({
            path: 'user',
            select: '-createdAt -updatedAt -__v',
        })
            .exec();
        if (!supplier) {
            throw new common_1.NotFoundException(`Supplier with ID ${id} not found`);
        }
        return supplier;
    }
    async findByName(name) {
        const supplier = await this.supplierModel
            .findOne({ name })
            .populate({
            path: 'categories',
            select: '-subcategories -createdAt -updatedAt -__v',
        })
            .populate({
            path: 'subcategories',
            select: '-createdAt -updatedAt -__v',
        })
            .populate({
            path: 'categories',
            select: '-subcategories -createdAt -updatedAt -__v',
        })
            .populate({
            path: 'deals',
            select: '-createdAt -updatedAt -__v',
        })
            .populate({
            path: 'user',
            select: '-createdAt -updatedAt -__v',
        })
            .exec();
        if (!supplier) {
            throw new common_1.NotFoundException(`Supplier with name ${name} not found`);
        }
        return supplier;
    }
    async findBySlug(slug) {
        const supplier = await this.supplierModel
            .findOne({ slug })
            .populate({
            path: 'categories',
            select: '-subcategories -createdAt -updatedAt -__v',
        })
            .populate({
            path: 'subcategories',
            select: '-createdAt -updatedAt -__v',
        })
            .populate({
            path: 'deals',
            select: '-createdAt -updatedAt -__v',
        })
            .populate({
            path: 'user',
            select: '-createdAt -updatedAt -__v',
        })
            .exec();
        if (!supplier) {
            throw new common_1.NotFoundException(`Supplier with slug ${slug} not found`);
        }
        return supplier;
    }
    async update(id, updateSupplierDto, user) {
        var _a;
        if (user.role.includes(role_enum_1.ROLES.SUPPLIER)) {
            if (((_a = user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== id) {
                throw new common_1.UnauthorizedException('Unauthorized | Supplier is not associated with the user');
            }
        }
        const { name, categories, subcategories, slug } = updateSupplierDto;
        if (!categories && !subcategories) {
            throw new common_1.BadRequestException('At least one of the following fields is required: categories, subcategories');
        }
        const session = await this.supplierModel.db.startSession();
        session.startTransaction();
        try {
            const existingSupplier = await this.supplierModel
                .findById(id)
                .session(session)
                .exec();
            if (!existingSupplier) {
                throw new common_1.NotFoundException(`Supplier with ID ${id} not found`);
            }
            if (slug && slug !== existingSupplier.slug) {
                const existingSupplierWithSlug = await this.supplierModel
                    .findOne({ slug })
                    .session(session);
                if (existingSupplierWithSlug) {
                    throw new common_1.BadRequestException(`Supplier with slug ${slug} already exists`);
                }
            }
            if (categories && categories.length > 0) {
                for (const categoryId of categories) {
                    const categoryExists = await this.categoryModel
                        .exists({ _id: categoryId })
                        .session(session);
                    if (!categoryExists) {
                        throw new common_1.NotFoundException(`Category with ID ${categoryId} not found`);
                    }
                }
            }
            if (subcategories && subcategories.length > 0) {
                for (const subcategoryId of subcategories) {
                    const subcategoryExists = await this.subcategoryModel
                        .exists({ _id: subcategoryId })
                        .session(session);
                    if (!subcategoryExists) {
                        throw new common_1.NotFoundException(`Subcategory with ID ${subcategoryId} not found`);
                    }
                }
            }
            const removedCategories = existingSupplier.categories.filter((categoryId) => !categories.includes(categoryId.toString()));
            if (removedCategories.length > 0) {
                await this.categoryModel.updateMany({ _id: { $in: removedCategories } }, { $pull: { suppliers: id } }, { session });
            }
            const removedSubcategories = existingSupplier.subcategories.filter((subcategoryId) => !subcategories.includes(subcategoryId.toString()));
            if (removedSubcategories.length > 0) {
                await this.subcategoryModel.updateMany({ _id: { $in: removedSubcategories } }, { $pull: { suppliers: id } }, { session });
            }
            await this.categoryModel.updateMany({ _id: { $in: categories } }, { $addToSet: { suppliers: id } }, { session });
            await this.subcategoryModel.updateMany({ _id: { $in: subcategories } }, { $addToSet: { suppliers: id } }, { session });
            existingSupplier.name = name;
            existingSupplier.categories = categories;
            existingSupplier.subcategories = subcategories;
            existingSupplier.call = updateSupplierDto.call;
            existingSupplier.whatsapp = updateSupplierDto.whatsapp;
            existingSupplier.wechat = updateSupplierDto.wechat;
            existingSupplier.accoldatedsAndCertification =
                updateSupplierDto.accoldatedsAndCertification;
            existingSupplier.map = updateSupplierDto.map;
            existingSupplier.description = updateSupplierDto.description;
            existingSupplier.excerpt = updateSupplierDto.excerpt;
            existingSupplier.map = updateSupplierDto.map;
            existingSupplier.location = updateSupplierDto.location;
            existingSupplier.fields = updateSupplierDto.fields;
            existingSupplier.slug = updateSupplierDto.slug;
            existingSupplier.isOverseasSupplier =
                updateSupplierDto.isOverseasSupplier;
            existingSupplier.isFeatured = updateSupplierDto.isFeatured;
            if (updateSupplierDto.expiryDate) {
                existingSupplier.expiryDate = new Date(updateSupplierDto.expiryDate);
            }
            await existingSupplier.save({ session });
            await session.commitTransaction();
            session.endSession();
            return existingSupplier;
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }
    async remove(id) {
        const session = await this.supplierModel.db.startSession();
        session.startTransaction();
        try {
            const supplier = await this.supplierModel
                .findByIdAndDelete(id)
                .session(session)
                .exec();
            if (!supplier) {
                throw new common_1.NotFoundException(`Supplier with ID ${id} not found`);
            }
            if (supplier.categories && supplier.categories.length > 0) {
                await this.categoryModel.updateMany({ _id: { $in: supplier.categories } }, { $pull: { suppliers: supplier._id } }, { session });
            }
            if (supplier.subcategories && supplier.subcategories.length > 0) {
                await this.subcategoryModel.updateMany({ _id: { $in: supplier.subcategories } }, { $pull: { suppliers: supplier._id } }, { session });
            }
            if (supplier.logoImage) {
                const key = supplier.logoImage.split('/').pop();
                if (key) {
                    await this.s3Service.deleteFile(key);
                }
            }
            if (supplier.bannerImage) {
                const key = supplier.bannerImage.split('/').pop();
                if (key) {
                    await this.s3Service.deleteFile(key);
                }
            }
            const products = await this.productModel
                .find({ supplier: supplier._id })
                .session(session);
            for (const product of products) {
                if (product.image) {
                    const key = product.image.split('/').pop();
                    if (key) {
                        await this.s3Service.deleteFile(key);
                    }
                }
            }
            await this.productModel
                .deleteMany({ supplier: supplier._id })
                .session(session);
            await this.sectionModel
                .deleteMany({ supplier: supplier._id })
                .session(session);
            if (supplier.user) {
                const user = await this.userModel.findById(supplier.user);
                if (user) {
                    if (user === null || user === void 0 ? void 0 : user.supplier) {
                        await this.userModel.updateOne({ _id: user._id }, { $unset: { supplier: 1 } }, { session });
                    }
                    await this.userModel.updateOne({ _id: user._id }, { role: role_enum_1.ROLES.CUSTOMER }, { session });
                }
            }
            const deals = await this.dealModel
                .find({ supplier: supplier._id })
                .session(session);
            for (const deal of deals) {
                if (deal.image) {
                    const key = deal.image.split('/').pop();
                    if (key) {
                        await this.s3Service.deleteFile(key);
                    }
                }
            }
            await this.dealModel
                .deleteMany({ supplier: supplier._id })
                .session(session);
            await session.commitTransaction();
            session.endSession();
            return supplier;
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }
    async uploadSupplierImage(image, user, supplierId, imageType) {
        if (!user) {
            throw new common_1.UnauthorizedException('Unauthorized | User not authenticated');
        }
        if (imageType !== 'logo' && imageType !== 'banner') {
            throw new common_1.BadRequestException('Invalid image type');
        }
        if (imageType === 'logo' && !user.role.includes(role_enum_1.ROLES.SUPER_ADMIN)) {
            throw new common_1.UnauthorizedException('Unauthorized | Super Admin role required');
        }
        if (imageType === 'banner' &&
            !user.role.includes(role_enum_1.ROLES.SUPER_ADMIN) &&
            !user.role.includes(role_enum_1.ROLES.SUPPLIER)) {
            throw new common_1.UnauthorizedException('Unauthorized | Super Admin or Supplier role required');
        }
        if (!image) {
            throw new common_1.BadRequestException('Image is required');
        }
        if (!supplierId) {
            throw new common_1.BadRequestException('Supplier ID is required');
        }
        const existingSupplier = await this.supplierModel.findById(supplierId);
        if (!existingSupplier) {
            throw new common_1.NotFoundException(`Supplier with ID ${supplierId} not found`);
        }
        if (user.role.includes(role_enum_1.ROLES.SUPPLIER) &&
            existingSupplier.user.toString() !== user._id.toString()) {
            throw new common_1.UnauthorizedException('Unauthorized | Supplier is not associated with the user');
        }
        const randomID = await (0, uuid_1.v4)();
        const s3Key = `supplier-${imageType}-${existingSupplier._id}-${randomID}`;
        if (!existingSupplier.deletedLogoImages) {
            existingSupplier.deletedLogoImages = [];
        }
        if (!existingSupplier.deletedBannerImages) {
            existingSupplier.deletedBannerImages = [];
        }
        if (imageType === 'logo' && existingSupplier.logoImage) {
            if (!existingSupplier.deletedLogoImages.includes(existingSupplier.logoImage)) {
                console.log(`Marking supplier logo for deletion: ${existingSupplier.logoImage}`);
                existingSupplier.deletedLogoImages.push(existingSupplier.logoImage);
            }
            else {
                console.log(`Logo URL already marked for deletion: ${existingSupplier.logoImage}`);
            }
        }
        if (imageType === 'banner' && existingSupplier.bannerImage) {
            if (!existingSupplier.deletedBannerImages.includes(existingSupplier.bannerImage)) {
                console.log(`Marking supplier banner for deletion: ${existingSupplier.bannerImage}`);
                existingSupplier.deletedBannerImages.push(existingSupplier.bannerImage);
            }
            else {
                console.log(`Banner URL already marked for deletion: ${existingSupplier.bannerImage}`);
            }
        }
        const uploadedImageURL = await this.s3Service.uploadImage(image[0], s3Key);
        if (imageType === 'logo') {
            existingSupplier.logoImage = uploadedImageURL;
        }
        else {
            existingSupplier.bannerImage = uploadedImageURL;
        }
        await existingSupplier.save();
        return {
            message: 'Image uploaded successfully',
            data: uploadedImageURL,
        };
    }
    async deleteSupplierImage(user, supplierId, imageType) {
        if (!user) {
            throw new common_1.UnauthorizedException('Unauthorized | User not authenticated');
        }
        if (imageType !== 'logo' && imageType !== 'banner') {
            throw new common_1.BadRequestException('Invalid image type');
        }
        if (imageType === 'logo' && !user.role.includes(role_enum_1.ROLES.SUPER_ADMIN)) {
            throw new common_1.UnauthorizedException('Unauthorized | Super Admin role required');
        }
        if (imageType === 'banner' &&
            !user.role.includes(role_enum_1.ROLES.SUPER_ADMIN) &&
            !user.role.includes(role_enum_1.ROLES.SUPPLIER)) {
            throw new common_1.UnauthorizedException('Unauthorized | Super Admin or Supplier role required');
        }
        if (!supplierId) {
            throw new common_1.BadRequestException('Supplier ID is required');
        }
        const existingSupplier = await this.supplierModel.findById(supplierId);
        if (!existingSupplier) {
            throw new common_1.NotFoundException(`Supplier with ID ${supplierId} not found`);
        }
        if (user.role.includes(role_enum_1.ROLES.SUPPLIER) &&
            existingSupplier.user.toString() !== user._id.toString()) {
            throw new common_1.UnauthorizedException('Unauthorized | Supplier is not associated with the user');
        }
        if (imageType === 'logo') {
            if (existingSupplier.logoImage) {
                const key = existingSupplier.logoImage.split('/').pop();
                if (key) {
                    await this.s3Service.deleteFile(key);
                }
            }
            existingSupplier.logoImage = '';
        }
        else {
            if (existingSupplier.bannerImage) {
                const key = existingSupplier.bannerImage.split('/').pop();
                if (key) {
                    await this.s3Service.deleteFile(key);
                }
            }
            existingSupplier.bannerImage = '';
        }
        await existingSupplier.save();
        return {
            message: 'Image deleted successfully',
        };
    }
    async attachUserToSupplier(userId, supplierId) {
        if (!supplierId) {
            throw new common_1.BadRequestException('Supplier ID is required');
        }
        const existingSupplier = await this.supplierModel.findById(supplierId);
        if (!existingSupplier) {
            throw new common_1.NotFoundException(`Supplier with ID ${supplierId} not found`);
        }
        if (existingSupplier.user) {
            throw new common_1.BadRequestException(`Supplier with ID ${supplierId} is already associated with a user`);
        }
        const user = await this.userModel.findById(userId);
        if (user === null || user === void 0 ? void 0 : user.supplier) {
            await this.supplierModel.updateOne({ _id: user.supplier }, { $unset: { user: 1 } });
        }
        existingSupplier.user = new mongoose_2.Types.ObjectId(userId);
        await existingSupplier.save();
        return existingSupplier;
    }
    async detachUserFromSupplier(supplierId) {
        if (!supplierId) {
            throw new common_1.BadRequestException('Supplier ID is required');
        }
        const existingSupplier = await this.supplierModel.findById(supplierId);
        if (!existingSupplier) {
            throw new common_1.NotFoundException(`Supplier with ID ${supplierId} not found`);
        }
        await this.supplierModel.updateOne({ _id: supplierId }, { $unset: { user: 1 } });
        await existingSupplier.save();
        return existingSupplier;
    }
    async createQuoteRequest(createQuoteRequestDto) {
        var _a, _b;
        const createdQuoteRequest = new this.quoteRequestModel(createQuoteRequestDto);
        await createdQuoteRequest.save();
        await this.mailService.sendQuoteRequestToUser({
            email: createQuoteRequestDto.email,
            createQuoteRequest: createQuoteRequestDto,
        });
        for (const supplierId of createQuoteRequestDto.suppliers) {
            const supplier = await this.supplierModel
                .findById(supplierId)
                .populate('user');
            if ((_a = supplier === null || supplier === void 0 ? void 0 : supplier.user) === null || _a === void 0 ? void 0 : _a.username) {
                await this.mailService.sendQuoteRequestToSupplier({
                    email: (_b = supplier === null || supplier === void 0 ? void 0 : supplier.user) === null || _b === void 0 ? void 0 : _b.username,
                    createQuoteRequest: createQuoteRequestDto,
                });
            }
            const superAdmins = await this.userModel.find({
                role: role_enum_1.ROLES.SUPER_ADMIN,
            });
            const emails = superAdmins.map((admin) => admin.username);
            for (const email of emails) {
                await this.mailService.sendQuoteRequestToSupplier({
                    email: email,
                    createQuoteRequest: createQuoteRequestDto,
                });
            }
            return createdQuoteRequest;
        }
    }
    async updateDraftStatus(id, isDraft) {
        const supplier = await this.supplierModel.findById(id);
        if (!supplier) {
            throw new common_1.NotFoundException(`Supplier with ID ${id} not found`);
        }
        supplier.isDraft = isDraft;
        await this.productModel.updateMany({ supplier: new mongoose_2.Types.ObjectId(id) }, { isDraft: isDraft });
        await this.dealModel.updateMany({ supplier: id }, { isDraft: isDraft });
        return supplier.save();
    }
    async checkExpiringSuppliersAndSendNotifications() {
        this.logger.log('Checking for suppliers expiring in a week...');
        const oneWeekFromNow = new Date();
        oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
        oneWeekFromNow.setHours(23, 59, 59, 999);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        try {
            const expiringSuppliersQuery = {
                expiryDate: {
                    $gte: today,
                    $lte: oneWeekFromNow,
                },
            };
            const expiringSuppliers = await this.supplierModel.find(expiringSuppliersQuery);
            if (expiringSuppliers.length > 0) {
                this.logger.log(`Found ${expiringSuppliers.length} suppliers expiring in the next 7 days`);
                const superAdmins = await this.userModel.find({
                    role: role_enum_1.ROLES.SUPER_ADMIN,
                });
                const emails = superAdmins.map((admin) => admin.username);
                if (superAdmins.length > 0) {
                    for (const email of emails) {
                        const suppliersList = expiringSuppliers.map((supplier) => {
                            var _a, _b;
                            return ({
                                name: supplier.name,
                                expiryDate: (_b = (_a = supplier.expiryDate) === null || _a === void 0 ? void 0 : _a.toLocaleDateString()) !== null && _b !== void 0 ? _b : 'N/A',
                                id: supplier._id,
                            });
                        });
                        await this.mailService.sendExpiryNotificationEmail(email, suppliersList);
                    }
                }
                else {
                    this.logger.warn('No super admins found to notify');
                }
            }
            else {
                this.logger.log('No suppliers expiring in the next 7 days');
            }
        }
        catch (error) {
            this.logger.error(`Error checking expiring suppliers: ${error.message}`, error.stack);
        }
    }
};
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_MIDNIGHT),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SupplierService.prototype, "checkExpiringSuppliersAndSendNotifications", null);
SupplierService = SupplierService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(supplier_schema_1.Supplier.name)),
    __param(1, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __param(2, (0, mongoose_1.InjectModel)(subcategory_schema_1.Subcategory.name)),
    __param(3, (0, mongoose_1.InjectModel)(users_schema_1.User.name)),
    __param(4, (0, mongoose_1.InjectModel)(deal_schema_1.Deal.name)),
    __param(5, (0, common_1.Inject)(s3_service_1.S3Service)),
    __param(6, (0, mongoose_1.InjectModel)(quoteRequest_schema_1.QuoteRequest.name)),
    __param(7, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(8, (0, mongoose_1.InjectModel)(section_schema_1.Section.name)),
    __param(9, (0, common_1.Inject)(mail_service_1.MailService)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        s3_service_1.S3Service,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mail_service_1.MailService])
], SupplierService);
exports.SupplierService = SupplierService;
//# sourceMappingURL=supplier.service.js.map