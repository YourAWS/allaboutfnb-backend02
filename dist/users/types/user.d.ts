import { Types } from 'mongoose';
export interface UserType {
    _id: Types.ObjectId;
    username: string;
    password: string;
    role: 'superadmin' | 'admin' | 'supplier' | 'customer';
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    country?: string;
    city?: string;
    streetAddress?: string;
    postalCode?: string;
    isApproved: boolean;
    userphoto?: string;
    approvalToken?: string;
    origin?: string;
    approvalTokenURL?: string;
    supplier?: Types.ObjectId;
}
