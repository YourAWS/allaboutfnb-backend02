import { Types } from 'mongoose';
declare class SubcategoryDto {
    _id: string;
    label: string;
    value: string;
}
declare class FieldDto {
    _id: string;
    category: string;
    subcategories: SubcategoryDto[];
    selectedSubcategories: SubcategoryDto[];
    disabled: boolean;
}
export declare class UpdateSupplierDto {
    readonly name: string;
    readonly categories: Types.ObjectId[];
    readonly subcategories: Types.ObjectId[];
    readonly user: Types.ObjectId;
    readonly location: string;
    readonly logoImage: string;
    readonly bannerImage: string;
    readonly excerpt: string;
    readonly description: string;
    readonly deals: Types.ObjectId[];
    readonly call: string;
    readonly whatsapp: string;
    readonly wechat: string;
    readonly accoldatedsAndCertification: string[];
    readonly map: string;
    readonly fields: FieldDto[];
    readonly expiryDate?: Date;
    readonly slug: string;
    readonly isOverseasSupplier: boolean;
    readonly isFeatured: boolean;
    readonly isDraft?: boolean;
}
export {};
