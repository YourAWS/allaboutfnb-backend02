/// <reference types="multer" />
import { SupplierService } from './supplier.service';
import { Supplier } from './supplier.schema';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { UserType } from 'src/users/types/user';
import { CreateQuoteRequestDto } from './dto/create-quote-request.dto';
export declare class SupplierController {
    private readonly supplierService;
    constructor(supplierService: SupplierService);
    create(createSupplierDto: CreateSupplierDto): Promise<Supplier>;
    findAll(): Promise<Supplier[]>;
    findOne(id: string): Promise<Supplier>;
    findByName(id: string): Promise<Supplier>;
    findBySlug(slug: string): Promise<Supplier>;
    update(id: string, updateSubcategoryDto: UpdateSupplierDto, user: UserType): Promise<Supplier>;
    remove(id: string): Promise<Supplier>;
    uploadSupplierBannerImage(image: Express.Multer.File[], user: UserType, supplierId: string): Promise<any>;
    uploadSupplierLogoImage(image: Express.Multer.File[], user: UserType, supplierId: string): Promise<any>;
    deleteSupplierBannerImage(user: UserType, supplierId: string): Promise<any>;
    deleteSupplierLogoImage(user: UserType, supplierId: string): Promise<any>;
    createQuoteRequest(quoteRequestData: CreateQuoteRequestDto): Promise<any>;
    triggerCronJob(): Promise<void>;
    setSupplierDraftStatus(id: string, isDraft: boolean): Promise<Supplier>;
}
