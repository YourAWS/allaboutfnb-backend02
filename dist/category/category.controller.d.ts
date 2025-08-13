/// <reference types="multer" />
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './DTO/create-category.dto';
import { UpdateCategoryDto } from './DTO/update-category.dto';
import { Category } from './category.schema';
import { UserType } from 'src/users/types/user';
export declare class CategoryController {
    private readonly categoryService;
    constructor(categoryService: CategoryService);
    create(createCategoryDto: CreateCategoryDto): Promise<Category>;
    findAll(): Promise<Category[]>;
    getMenuDropdownCategories(): Promise<Partial<Category>[]>;
    findOne(id: string): Promise<Category>;
    findByName(name: string): Promise<Category>;
    update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category>;
    remove(id: string): Promise<Category>;
    uploadCategoryImage(image: Express.Multer.File[], user: UserType, categoryId: string): Promise<any>;
    getSuppliersBySlug(slug: string): Promise<any[]>;
    getPaginatedSuppliersBySlug(slug: string, page?: number, limit?: number): Promise<any[]>;
}
