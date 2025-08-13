/// <reference types="multer" />
import { ProductService } from './product.service';
import { CreateProductDto, ProductClassification } from './dto/create-product.dto';
import { UserType } from 'src/users/types/user';
import { UpdateProductDto } from './dto/update-product.dto';
export declare class ProductController {
    private readonly productService;
    constructor(productService: ProductService);
    createProduct(createProductDto: CreateProductDto, user: UserType): Promise<import("./schemas/product.schema").Product>;
    updateProduct(id: string, updateProductDto: UpdateProductDto, user: UserType): Promise<any>;
    deleteProduct(id: string, user: UserType): Promise<{
        message: string;
    }>;
    getAllProducts(): Promise<import("./schemas/product.schema").Product[]>;
    getFilteredProducts(classification?: ProductClassification, page?: number, limit?: number): Promise<{
        products: import("./schemas/product.schema").Product[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
    getProductById(id: string): Promise<import("./schemas/product.schema").Product | null>;
    getProductsBySupplier(supplierId: string): Promise<import("./schemas/product.schema").Product[]>;
    uploadProductImage(image: Express.Multer.File[], user: UserType, productId: string): Promise<any>;
    deleteproductImage(user: UserType, productId: string): Promise<any>;
    getProductBySlug(slug: string): Promise<import("./schemas/product.schema").Product | null>;
}
