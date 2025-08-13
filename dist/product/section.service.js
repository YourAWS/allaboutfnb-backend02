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
exports.SectionService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const section_schema_1 = require("./schemas/section.schema");
const role_enum_1 = require("../auth/role.enum");
const product_schema_1 = require("./schemas/product.schema");
let SectionService = class SectionService {
    constructor(sectionModel, productModel) {
        this.sectionModel = sectionModel;
        this.productModel = productModel;
    }
    async create(createSectionDto, user) {
        var _a;
        const { supplier, name, products } = createSectionDto;
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== supplier.toString()) {
            throw new common_1.BadRequestException('You are not allowed to create sections for other suppliers');
        }
        const supplierId = new mongoose_2.Types.ObjectId(supplier);
        const existingSection = await this.sectionModel
            .findOne({ name, supplier: supplierId })
            .exec();
        if (existingSection) {
            throw new common_1.BadRequestException('A section with this name already exists for this supplier');
        }
        const productObjectIds = products === null || products === void 0 ? void 0 : products.map((id) => new mongoose_2.Types.ObjectId(id));
        const ownedProducts = await this.productModel
            .find({ _id: { $in: productObjectIds }, supplier: supplierId })
            .distinct('_id')
            .exec();
        const uniqueProductIds = Array.from(new Set(ownedProducts.map((id) => new mongoose_2.Types.ObjectId(id))));
        const section = new this.sectionModel({
            name,
            supplier: supplierId,
            products: uniqueProductIds,
        });
        await section.save();
        return section;
    }
    async findAll() {
        return this.sectionModel
            .find()
            .populate('products')
            .populate({
            path: 'supplier',
            select: '-createdAt -updatedAt -__v -fields',
        })
            .exec();
    }
    async findById(id) {
        const section = await this.sectionModel
            .findById(id)
            .populate('products')
            .populate({
            path: 'supplier',
            select: '-createdAt -updatedAt -__v -fields',
        })
            .exec();
        if (!section) {
            throw new common_1.NotFoundException(`Section with ID ${id} not found`);
        }
        return section;
    }
    async update(id, updateSectionDto, user) {
        var _a;
        const section = await this.sectionModel.findById(id);
        if (!section) {
            throw new common_1.NotFoundException(`Section with ID ${id} not found`);
        }
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== section.supplier.toString()) {
            throw new common_1.BadRequestException('You are not allowed to update this section');
        }
        let updatedProducts = updateSectionDto.products;
        if (updatedProducts) {
            const productObjectIds = updatedProducts
                .filter((id) => mongoose_2.Types.ObjectId.isValid(id))
                .map((id) => new mongoose_2.Types.ObjectId(id));
            const ownedProducts = await this.productModel
                .find({
                _id: { $in: productObjectIds },
                supplier: section.supplier,
            })
                .distinct('_id')
                .exec();
            updatedProducts = Array.from(new Set(ownedProducts));
        }
        const updatedSection = await this.sectionModel.findByIdAndUpdate(id, Object.assign(Object.assign({}, updateSectionDto), { products: updatedProducts }), { new: true });
        return updatedSection;
    }
    async delete(id, user) {
        var _a;
        const section = await this.sectionModel.findById(id);
        if (!section) {
            throw new common_1.NotFoundException(`Section with ID ${id} not found`);
        }
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== section.supplier.toString()) {
            throw new common_1.BadRequestException('You are not allowed to delete this section');
        }
        await this.sectionModel.findByIdAndDelete(id);
        return { message: 'Section deleted successfully' };
    }
    async findBySupplierId(supplierId) {
        return this.sectionModel
            .find({ supplier: new mongoose_2.Types.ObjectId(supplierId) })
            .populate('products')
            .populate({
            path: 'supplier',
            select: '-createdAt -updatedAt -__v -fields',
        })
            .exec();
    }
};
SectionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(section_schema_1.Section.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], SectionService);
exports.SectionService = SectionService;
//# sourceMappingURL=section.service.js.map