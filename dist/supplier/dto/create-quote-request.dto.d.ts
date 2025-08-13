import { Types } from 'mongoose';
declare class ProductDto {
    productDescription: string;
    quantity: string;
    frequency: string;
}
export declare class CreateQuoteRequestDto {
    readonly name: string;
    readonly number: string;
    readonly email: string;
    readonly companyName: string;
    readonly businessType: string;
    readonly miscellaneousDetails: string;
    readonly categoryName: string;
    readonly subcategoriesName: string[];
    readonly suppliers: Types.ObjectId[];
    readonly products: ProductDto[];
}
export {};
