import { SubcategoryService } from './subcategory.service';
import { CreateSubcategoryDto } from './dto/create-subcategory.dto';
import { UpdateSubcategoryDto } from './dto/update-subcategory.dto';
import { Subcategory } from './subcategory.schema';
export declare class SubcategoryController {
    private readonly subcategoryService;
    constructor(subcategoryService: SubcategoryService);
    create(createSubcategoryDto: CreateSubcategoryDto): Promise<Subcategory>;
    findAll(): Promise<Subcategory[]>;
    findOne(id: string): Promise<Subcategory>;
    update(id: string, updateSubcategoryDto: UpdateSubcategoryDto): Promise<Subcategory>;
    remove(id: string): Promise<Subcategory>;
    getSuppliersBySlug(slug: string): Promise<any[]>;
    getPaginatedSuppliersBySlug(slug: string, page?: number, limit?: number): Promise<any[]>;
}
