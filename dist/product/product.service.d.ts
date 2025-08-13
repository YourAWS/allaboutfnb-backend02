/// <reference types="multer" />
import { Model } from 'mongoose';
import { Product, ProductClassification, ProductDocument } from './schemas/product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { Section } from './schemas/section.schema';
import { UserType } from 'src/users/types/user';
import { UpdateProductDto } from './dto/update-product.dto';
import { S3Service } from 'src/s3/s3.service';
import { MailService } from 'src/mail/mail.service';
export declare class ProductService {
    private readonly productModel;
    private readonly sectionModel;
    private readonly s3Service;
    private readonly mailService;
    constructor(productModel: Model<ProductDocument>, sectionModel: Model<Section>, s3Service: S3Service, mailService: MailService);
    create(createProductDto: CreateProductDto, user: UserType): Promise<Product>;
    update(productId: string, updateProductDto: UpdateProductDto, user: UserType): Promise<any>;
    delete(productId: string, user: UserType): Promise<{
        message: string;
    }>;
    findAll(): Promise<Product[]>;
    findById(id: string): Promise<Product | null>;
    findBySlug(slug: string): Promise<Product | null>;
    findBySupplier(supplierId: string): Promise<Product[]>;
    uploadProductImage(image: Express.Multer.File[], user: UserType, productId: string): Promise<any>;
    deleteProductImage(user: UserType, productId: string): Promise<any>;
    findFiltered(classification?: ProductClassification, page?: number, limit?: number): Promise<{
        products: Product[];
        total: number;
        page: number;
        limit: number;
        pages: number;
    }>;
}
