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
exports.SubcategoryService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const subcategory_schema_1 = require("./subcategory.schema");
const category_schema_1 = require("../category/category.schema");
const supplier_schema_1 = require("../supplier/supplier.schema");
let SubcategoryService = class SubcategoryService {
    constructor(subcategoryModel, categoryModel, supplierModel) {
        this.subcategoryModel = subcategoryModel;
        this.categoryModel = categoryModel;
        this.supplierModel = supplierModel;
    }
    async create(createSubcategoryDto) {
        const { category } = createSubcategoryDto;
        const parentCategory = await this.categoryModel
            .findById(category)
            .exec();
        if (!parentCategory) {
            throw new common_1.NotFoundException(`Category with ID ${category} not found`);
        }
        const createdSubcategory = new this.subcategoryModel(createSubcategoryDto);
        const savedSubcategory = await createdSubcategory.save();
        parentCategory.subcategories.push(savedSubcategory._id);
        await parentCategory.save();
        return savedSubcategory;
    }
    async findAll() {
        return this.subcategoryModel.find().populate('category').exec();
    }
    async findOne(id) {
        const subcategory = await this.subcategoryModel.findById(id).exec();
        if (!subcategory) {
            throw new common_1.NotFoundException(`Subcategory with ID ${id} not found`);
        }
        return subcategory;
    }
    async update(id, updateSubcategoryDto) {
        const session = await this.subcategoryModel.db.startSession();
        session.startTransaction();
        try {
            const existingSubcategory = await this.subcategoryModel
                .findById(id)
                .session(session)
                .exec();
            if (!existingSubcategory) {
                throw new common_1.NotFoundException(`Subcategory with ID ${id} not found`);
            }
            const { category } = updateSubcategoryDto;
            if (category &&
                category.toString() !== existingSubcategory.category.toString()) {
                await this.categoryModel
                    .updateOne({ _id: existingSubcategory.category }, { $pull: { subcategories: existingSubcategory._id } }, { session })
                    .exec();
                await this.categoryModel
                    .updateOne({ _id: category }, { $push: { subcategories: existingSubcategory._id } }, { session })
                    .exec();
            }
            const updatedSubcategory = await this.subcategoryModel
                .findByIdAndUpdate(id, updateSubcategoryDto, {
                new: true,
                session,
            })
                .exec();
            await session.commitTransaction();
            session.endSession();
            if (!updatedSubcategory) {
                throw new common_1.NotFoundException(`Subcategory with ID ${id} not found`);
            }
            return updatedSubcategory;
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }
    async remove(id) {
        const session = await this.subcategoryModel.db.startSession();
        session.startTransaction();
        try {
            const subcategory = await this.subcategoryModel
                .findById(id)
                .session(session)
                .exec();
            if (!subcategory) {
                throw new common_1.NotFoundException(`Subcategory with ID ${id} not found`);
            }
            await this.categoryModel
                .updateOne({ _id: subcategory.category }, { $pull: { subcategories: subcategory._id } }, { session })
                .exec();
            await this.supplierModel
                .updateMany({ subcategories: id }, { $pull: { subcategories: id } }, { session })
                .exec();
            await this.subcategoryModel
                .findByIdAndRemove(id)
                .session(session)
                .exec();
            await session.commitTransaction();
            session.endSession();
            return subcategory;
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }
    async findSuppliersBySlug(slug) {
        const subcategory = await this.subcategoryModel
            .findOne({ slug })
            .populate('suppliers')
            .exec();
        if (!subcategory) {
            throw new common_1.NotFoundException(`Subcategory with slug "${slug}" not found`);
        }
        return subcategory.suppliers;
    }
    async findPaginatedSuppliersBySlug(slug, page = 1, limit = 10) {
        const subcategory = await this.subcategoryModel
            .findOne({ slug })
            .populate('suppliers')
            .exec();
        if (!subcategory) {
            throw new common_1.NotFoundException(`Subcategory with slug "${slug}" not found`);
        }
        const allSuppliers = subcategory.suppliers;
        const totalItems = allSuppliers.length;
        const totalPages = Math.ceil(totalItems / limit);
        const startIndex = (page - 1) * limit;
        const endIndex = Math.min(startIndex + limit, totalItems);
        const paginatedSuppliers = allSuppliers.slice(startIndex, endIndex);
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
SubcategoryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(subcategory_schema_1.Subcategory.name)),
    __param(1, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __param(2, (0, mongoose_1.InjectModel)(supplier_schema_1.Supplier.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], SubcategoryService);
exports.SubcategoryService = SubcategoryService;
//# sourceMappingURL=subcategory.service.js.map