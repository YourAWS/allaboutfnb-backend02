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
exports.CategoryService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const category_schema_1 = require("./category.schema");
const subcategory_schema_1 = require("../subcategory/subcategory.schema");
const supplier_schema_1 = require("../supplier/supplier.schema");
const s3_service_1 = require("../s3/s3.service");
const uuid_1 = require("uuid");
let CategoryService = class CategoryService {
    constructor(categoryModel, subcategoryModel, supplierModel, s3Service) {
        this.categoryModel = categoryModel;
        this.subcategoryModel = subcategoryModel;
        this.supplierModel = supplierModel;
        this.s3Service = s3Service;
    }
    async create(createCategoryDto) {
        const { name } = createCategoryDto;
        const existingCategory = await this.categoryModel
            .findOne({ name })
            .exec();
        if (existingCategory) {
            throw new common_1.BadRequestException(`Category with name "${name}" already exists`);
        }
        const createdCategory = new this.categoryModel(createCategoryDto);
        return createdCategory.save();
    }
    async findAll() {
        return this.categoryModel.find().populate('subcategories').exec();
    }
    async getMenuDropdownCategories() {
        return this.categoryModel.find({}, { _id: 1, name: 1, slug: 1 }).exec();
    }
    async findOne(id) {
        const category = await this.categoryModel.findById(id).exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category with ID ${id} not found`);
        }
        return category;
    }
    async findByName(name) {
        const category = await this.categoryModel
            .findOne({ name })
            .populate('subcategories')
            .populate('suppliers')
            .exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category with name ${name} not found`);
        }
        return category;
    }
    async update(id, updateCategoryDto) {
        const existingCategory = await this.categoryModel
            .findByIdAndUpdate(id, updateCategoryDto, { new: true })
            .exec();
        if (!existingCategory) {
            throw new common_1.NotFoundException(`Category with ID ${id} not found`);
        }
        return existingCategory;
    }
    async remove(id) {
        const session = await this.categoryModel.db.startSession();
        session.startTransaction();
        try {
            const deletedCategory = await this.categoryModel
                .findByIdAndRemove(id)
                .session(session)
                .exec();
            if (!deletedCategory) {
                throw new common_1.NotFoundException(`Category with ID ${id} not found`);
            }
            await this.subcategoryModel
                .updateMany({ category: id }, { $set: { category: null } }, { session })
                .exec();
            await this.supplierModel
                .updateMany({ categories: id }, { $pull: { categories: id } }, { session })
                .exec();
            await session.commitTransaction();
            session.endSession();
            return deletedCategory;
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }
    async uploadCategoryImage(image, user, categoryId) {
        if (!user) {
            throw new common_1.UnauthorizedException('Unauthorized | User not authenticated');
        }
        if (!image) {
            throw new common_1.BadRequestException('Image is required');
        }
        if (!image[0].mimetype.startsWith('image')) {
            throw new common_1.BadRequestException('Invalid image file');
        }
        if (!categoryId) {
            throw new common_1.BadRequestException('Category ID is required');
        }
        const existingCategory = await this.categoryModel.findById(categoryId);
        if (!existingCategory) {
            throw new common_1.NotFoundException(`Category with ID ${categoryId} not found`);
        }
        const randomID = await (0, uuid_1.v4)();
        const s3Key = `category-${existingCategory._id}-${randomID}`;
        if (existingCategory.image) {
            if (!existingCategory.deletedImages) {
                existingCategory.deletedImages = [];
            }
            if (!existingCategory.deletedImages.includes(existingCategory.image)) {
                console.log(`Marking category image for deletion: ${existingCategory.image}`);
                existingCategory.deletedImages.push(existingCategory.image);
            }
            else {
                console.log(`Category image URL already marked for deletion: ${existingCategory.image}`);
            }
        }
        const uploadedImageURL = await this.s3Service.uploadImage(image[0], s3Key);
        existingCategory.image = uploadedImageURL;
        await existingCategory.save();
        return {
            message: 'Category image uploaded successfully',
            data: uploadedImageURL,
        };
    }
    async findSuppliersBySlug(slug) {
        const category = await this.categoryModel
            .findOne({ slug })
            .populate('suppliers')
            .exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category with slug "${slug}" not found`);
        }
        const filteredSuppliers = category.suppliers.filter((supplier) => !supplier.isDraft);
        return filteredSuppliers;
    }
    async findPaginatedSuppliersBySlug(slug, page = 1, limit = 10) {
        const category = await this.categoryModel
            .findOne({ slug })
            .populate('suppliers')
            .exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category with slug "${slug}" not found`);
        }
        const filteredSuppliers = category.suppliers.filter((supplier) => !supplier.isDraft);
        const totalItems = filteredSuppliers.length;
        const totalPages = Math.ceil(totalItems / limit);
        const startIndex = (page - 1) * limit;
        const endIndex = Math.min(startIndex + limit, totalItems);
        const paginatedSuppliers = filteredSuppliers.slice(startIndex, endIndex);
        return {
            suppliers: paginatedSuppliers,
            pagination: {
                totalItems,
                totalPages,
                currentPage: page,
                limit,
            },
        };
    }
};
CategoryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __param(1, (0, mongoose_1.InjectModel)(subcategory_schema_1.Subcategory.name)),
    __param(2, (0, mongoose_1.InjectModel)(supplier_schema_1.Supplier.name)),
    __param(3, (0, common_1.Inject)(s3_service_1.S3Service)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        s3_service_1.S3Service])
], CategoryService);
exports.CategoryService = CategoryService;
//# sourceMappingURL=category.service.js.map