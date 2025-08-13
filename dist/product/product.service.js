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
exports.ProductService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const product_schema_1 = require("./schemas/product.schema");
const section_schema_1 = require("./schemas/section.schema");
const role_enum_1 = require("../auth/role.enum");
const s3_service_1 = require("../s3/s3.service");
const mail_service_1 = require("../mail/mail.service");
const uuid_1 = require("uuid");
let ProductService = class ProductService {
    constructor(productModel, sectionModel, s3Service, mailService) {
        this.productModel = productModel;
        this.sectionModel = sectionModel;
        this.s3Service = s3Service;
        this.mailService = mailService;
    }
    async create(createProductDto, user) {
        var _a;
        const { supplier, section, name } = createProductDto;
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== (supplier === null || supplier === void 0 ? void 0 : supplier.toString())) {
            throw new common_1.BadRequestException('You are not allowed to create products for other suppliers');
        }
        let assignedSection = section;
        if (section) {
            const existingSection = await this.sectionModel.findById(section);
            if (!existingSection) {
                throw new common_1.BadRequestException(`Section with ID ${section} not found`);
            }
        }
        else {
            let defaultSection = await this.sectionModel.findOne({
                supplier: new mongoose_2.Types.ObjectId(supplier),
                name: 'General',
            });
            if (!defaultSection) {
                defaultSection = await this.sectionModel.create({
                    name: 'General',
                    supplier: new mongoose_2.Types.ObjectId(supplier),
                });
            }
            assignedSection = defaultSection._id;
        }
        const slug = createProductDto.slug;
        if (slug) {
            const existingProductWithSlug = await this.productModel.findOne({
                slug,
            });
            if (existingProductWithSlug) {
                throw new common_1.BadRequestException(`Slug '${slug}' is already taken. Please choose another.`);
            }
        }
        const product = new this.productModel(Object.assign(Object.assign({}, createProductDto), { slug, supplier: new mongoose_2.Types.ObjectId(supplier), section: assignedSection }));
        await product.save();
        await this.sectionModel.findByIdAndUpdate(assignedSection, {
            $push: { products: product._id },
        });
        return product;
    }
    async update(productId, updateProductDto, user) {
        var _a;
        const product = await this.productModel.findById(productId);
        if (!product) {
            throw new common_1.BadRequestException(`Product with ID ${productId} not found`);
        }
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== product.supplier.toString()) {
            throw new common_1.BadRequestException('You are not allowed to update products of other suppliers');
        }
        if (updateProductDto.section) {
            const sectionExists = await this.sectionModel.findById(updateProductDto.section);
            if (!sectionExists) {
                throw new common_1.BadRequestException(`Section with ID ${updateProductDto.section} not found`);
            }
        }
        if (updateProductDto.slug) {
            const existingProductWithSlug = await this.productModel.findOne({
                slug: updateProductDto.slug,
            });
            if (existingProductWithSlug &&
                existingProductWithSlug._id.toString() !== productId) {
                throw new common_1.BadRequestException(`Slug '${updateProductDto.slug}' is already taken. Please choose another.`);
            }
        }
        const updatedProduct = await this.productModel.findByIdAndUpdate(productId, Object.assign({}, updateProductDto), { new: true });
        return updatedProduct;
    }
    async delete(productId, user) {
        var _a;
        const product = await this.productModel.findById(productId);
        if (!product) {
            throw new common_1.BadRequestException(`Product with ID ${productId} not found`);
        }
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== product.supplier.toString()) {
            throw new common_1.BadRequestException('You are not allowed to delete products of other suppliers');
        }
        await this.sectionModel.findByIdAndUpdate(product.section, {
            $pull: { products: product._id },
        });
        if (product.image) {
            const key = product.image.split('/').pop();
            if (key) {
                await this.s3Service.deleteFile(key);
            }
        }
        await this.productModel.findByIdAndDelete(productId);
        return { message: 'Product deleted successfully' };
    }
    async findAll() {
        return this.productModel
            .find()
            .populate('section')
            .populate({
            path: 'supplier',
            select: '-createdAt -updatedAt -__v -fields',
        })
            .exec();
    }
    async findById(id) {
        const product = this.productModel
            .findById(id)
            .populate('section')
            .populate({
            path: 'supplier',
            select: '-createdAt -updatedAt -__v -fields',
        })
            .exec();
        if (!product) {
            throw new common_1.BadRequestException(`Product with ID ${id} not found`);
        }
        return product;
    }
    async findBySlug(slug) {
        const product = await this.productModel
            .findOne({ slug })
            .populate('section')
            .populate({
            path: 'supplier',
            select: '-createdAt -updatedAt -__v -fields',
        })
            .exec();
        if (!product) {
            throw new common_1.NotFoundException(`Product with slug '${slug}' not found`);
        }
        return product;
    }
    async findBySupplier(supplierId) {
        return this.productModel
            .find({ supplier: new mongoose_2.Types.ObjectId(supplierId) })
            .populate('section')
            .populate({
            path: 'supplier',
            select: '-createdAt -updatedAt -__v -fields',
        })
            .exec();
    }
    async uploadProductImage(image, user, productId) {
        var _a;
        if (!image) {
            throw new common_1.BadRequestException('Image is required');
        }
        if (!image[0].mimetype.startsWith('image')) {
            throw new common_1.BadRequestException('Invalid image file');
        }
        if (!productId) {
            throw new common_1.BadRequestException('Product ID is required');
        }
        const product = await this.productModel.findById(productId);
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID ${productId} not found`);
        }
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== product.supplier.toString()) {
            throw new common_1.BadRequestException('Product is not associated with Supplier');
        }
        const randomID = await (0, uuid_1.v4)();
        const s3Key = `product-${product._id}-${randomID}`;
        if (!product.deletedImages) {
            product.deletedImages = [];
        }
        if (product.image) {
            if (!product.deletedImages.includes(product.image)) {
                console.log(`Marking product image for deletion: ${product.image}`);
                product.deletedImages.push(product.image);
            }
            else {
                console.log(`Product image URL already marked for deletion: ${product.image}`);
            }
        }
        const uploadedImageURL = await this.s3Service.uploadImage(image[0], s3Key);
        product.image = uploadedImageURL;
        await product.save();
        return {
            message: 'Image uploaded successfully',
            data: uploadedImageURL,
        };
    }
    async deleteProductImage(user, productId) {
        var _a;
        if (!productId) {
            throw new common_1.BadRequestException('Product ID is required');
        }
        const product = await this.productModel.findById(productId);
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID ${productId} not found`);
        }
        if (user.role === role_enum_1.ROLES.SUPPLIER &&
            ((_a = user === null || user === void 0 ? void 0 : user.supplier) === null || _a === void 0 ? void 0 : _a.toString()) !== product.supplier.toString()) {
            throw new common_1.BadRequestException('Product is not associated with Supplier');
        }
        if (!product.image) {
            throw new common_1.BadRequestException('No image to delete');
        }
        const key = product.image.split('/').pop();
        if (key) {
            await this.s3Service.deleteFile(key);
        }
        else {
            throw new common_1.BadRequestException('Invalid image key');
        }
        await this.productModel.updateOne({ _id: productId }, { $unset: { image: 1 } });
        await product.save();
        return {
            message: 'Image deleted successfully',
        };
    }
    async findFiltered(classification, page = 1, limit = 10) {
        const query = classification ? { classification } : {};
        const skip = (page - 1) * limit;
        const [products, total] = await Promise.all([
            this.productModel
                .find(query)
                .populate('section')
                .populate({
                path: 'supplier',
                select: '-createdAt -updatedAt -__v -fields',
            })
                .skip(skip)
                .limit(limit)
                .exec(),
            this.productModel.countDocuments(query),
        ]);
        return {
            products,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
        };
    }
};
ProductService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(1, (0, mongoose_1.InjectModel)(section_schema_1.Section.name)),
    __param(2, (0, common_1.Inject)(s3_service_1.S3Service)),
    __param(3, (0, common_1.Inject)(mail_service_1.MailService)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        s3_service_1.S3Service,
        mail_service_1.MailService])
], ProductService);
exports.ProductService = ProductService;
//# sourceMappingURL=product.service.js.map