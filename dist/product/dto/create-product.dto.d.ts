import { Types } from 'mongoose';
export declare enum ProductClassification {
    Food = "Food",
    Service = "Service",
    Equipment = "Equipment"
}
export declare class CreateProductDto {
    readonly name: string;
    readonly slug?: string;
    readonly description?: string;
    readonly price?: number;
    readonly classification?: ProductClassification;
    readonly supplier?: Types.ObjectId;
    readonly section?: Types.ObjectId;
}
