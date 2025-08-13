import { Model } from 'mongoose';
import { Subcategory, SubcategoryDocument } from './subcategory.schema';
import { CreateSubcategoryDto } from './dto/create-subcategory.dto';
import { UpdateSubcategoryDto } from './dto/update-subcategory.dto';
import { CategoryDocument } from '../category/category.schema';
import { SupplierDocument } from 'src/supplier/supplier.schema';
export declare class SubcategoryService {
    private subcategoryModel;
    private categoryModel;
    private supplierModel;
    constructor(subcategoryModel: Model<SubcategoryDocument>, categoryModel: Model<CategoryDocument>, supplierModel: Model<SupplierDocument>);
    create(createSubcategoryDto: CreateSubcategoryDto): Promise<Subcategory>;
    findAll(): Promise<Subcategory[]>;
    findOne(id: string): Promise<Subcategory>;
    update(id: string, updateSubcategoryDto: UpdateSubcategoryDto): Promise<Subcategory>;
    remove(id: string): Promise<Subcategory>;
    findSuppliersBySlug(slug: string): Promise<any[]>;
    findPaginatedSuppliersBySlug(slug: string, page?: number, limit?: number): Promise<any>;
}
