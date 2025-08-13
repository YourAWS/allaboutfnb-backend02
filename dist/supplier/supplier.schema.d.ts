/// <reference types="mongoose/types/aggregate" />
/// <reference types="mongoose/types/callback" />
/// <reference types="mongoose/types/collection" />
/// <reference types="mongoose/types/connection" />
/// <reference types="mongoose/types/cursor" />
/// <reference types="mongoose/types/document" />
/// <reference types="mongoose/types/error" />
/// <reference types="mongoose/types/expressions" />
/// <reference types="mongoose/types/helpers" />
/// <reference types="mongoose/types/middlewares" />
/// <reference types="mongoose/types/indexes" />
/// <reference types="mongoose/types/models" />
/// <reference types="mongoose/types/mongooseoptions" />
/// <reference types="mongoose/types/pipelinestage" />
/// <reference types="mongoose/types/populate" />
/// <reference types="mongoose/types/query" />
/// <reference types="mongoose/types/schemaoptions" />
/// <reference types="mongoose/types/schematypes" />
/// <reference types="mongoose/types/session" />
/// <reference types="mongoose/types/types" />
/// <reference types="mongoose/types/utility" />
/// <reference types="mongoose/types/validation" />
/// <reference types="mongoose/types/virtuals" />
/// <reference types="mongoose/types/inferschematype" />
import { HydratedDocument, Types } from 'mongoose';
export declare type SupplierDocument = HydratedDocument<Supplier>;
export declare class Supplier {
    name: string;
    categories: Types.ObjectId[];
    subcategories: Types.ObjectId[];
    user: Types.ObjectId;
    location: string;
    logoImage?: string;
    bannerImage?: string;
    excerpt?: string;
    map?: string;
    description?: string;
    deals?: Types.ObjectId[];
    call?: string;
    whatsapp?: string;
    wechat?: string;
    accoldatedsAndCertification?: string[];
    fields?: {
        category: string;
        subcategories: {
            label: string;
            value: string;
        }[];
        selectedSubcategories: {
            label: string;
            value: string;
        }[];
        disabled: boolean;
    }[];
    expiryDate?: Date;
    slug?: string;
    isOverseasSupplier?: boolean;
    isFeatured?: boolean;
    deletedLogoImages?: string[];
    deletedBannerImages?: string[];
    isDraft?: boolean;
}
export declare const SupplierSchema: import("mongoose").Schema<Supplier, import("mongoose").Model<Supplier, any, any, any, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Supplier>;
