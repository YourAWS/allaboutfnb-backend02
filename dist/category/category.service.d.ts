/// <reference types="multer" />
import { Model } from 'mongoose';
import { Category, CategoryDocument } from './category.schema';
import { CreateCategoryDto } from './DTO/create-category.dto';
import { UpdateCategoryDto } from './DTO/update-category.dto';
import { SubcategoryDocument } from 'src/subcategory/subcategory.schema';
import { SupplierDocument } from 'src/supplier/supplier.schema';
import { UserType } from 'src/users/types/user';
import { S3Service } from 'src/s3/s3.service';
export declare class CategoryService {
    private categoryModel;
    private subcategoryModel;
    private supplierModel;
    private readonly s3Service;
    constructor(categoryModel: Model<CategoryDocument>, subcategoryModel: Model<SubcategoryDocument>, supplierModel: Model<SupplierDocument>, s3Service: S3Service);
    create(createCategoryDto: CreateCategoryDto): Promise<Category>;
    findAll(): Promise<Category[]>;
    getMenuDropdownCategories(): Promise<Partial<Category>[]>;
    findOne(id: string): Promise<Category>;
    findByName(name: string): Promise<Category>;
    update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category>;
    remove(id: string): Promise<Category>;
    uploadCategoryImage(image: Express.Multer.File[], user: UserType, categoryId: string): Promise<any>;
    findSuppliersBySlug(slug: string): Promise<any[]>;
    findPaginatedSuppliersBySlug(slug: string, page?: number, limit?: number): Promise<any>;
}
