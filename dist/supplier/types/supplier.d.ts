import { Types } from 'mongoose';
export interface SupplierType {
    _id: Types.ObjectId;
    name: string;
    categories: Types.ObjectId[];
    subcategories: Types.ObjectId[];
    user: Types.ObjectId;
    location: string;
    logoImage?: string;
    bannerImage?: string;
    excerpt?: string;
    description?: string;
    deals?: Types.ObjectId[];
    call?: string;
    whatsapp?: string;
    wechat?: string;
    accoldatedsAndCertification?: string[];
    map?: string;
}
