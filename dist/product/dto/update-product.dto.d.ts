import { Types } from 'mongoose';
import { ProductClassification } from './create-product.dto';
export declare class UpdateProductDto {
    readonly name?: string;
    readonly slug?: string;
    readonly description?: string;
    readonly price?: string;
    readonly classification?: ProductClassification;
    readonly section?: Types.ObjectId;
    readonly isDraft?: boolean;
}
