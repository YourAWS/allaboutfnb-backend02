import { Types } from 'mongoose';
export declare class CreateSectionDto {
    readonly name: string;
    readonly supplier: Types.ObjectId;
    readonly products?: Types.ObjectId[];
}
export declare class UpdateSectionDto {
    readonly name?: string;
    readonly products?: Types.ObjectId[];
}
