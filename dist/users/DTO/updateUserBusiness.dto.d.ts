import { BUSINESS_TYPE, ASIAN_CUISINES, MIDDLE_EASTERN_MEDITERRANEAN_CUISINES, WESTERN_CUISINES, OTHERS_CUISINES } from '../enum/userBusiness';
export declare class CreateUserBusinessDto {
    name: string;
    location: string;
    description?: string;
    website?: string;
    images?: string[];
    isHalal: boolean;
    businessType?: BUSINESS_TYPE;
    cuisineAsian?: ASIAN_CUISINES[];
    cuisineMiddleEasternMediterranean?: MIDDLE_EASTERN_MEDITERRANEAN_CUISINES[];
    cuisineWestern?: WESTERN_CUISINES[];
    cuisineOthers?: OTHERS_CUISINES[];
    isEnabled: boolean;
}
export declare class UpdateUserBusinessDto extends CreateUserBusinessDto {
}
export declare class UpdateBusinessApprovalDto {
    isApproved: boolean;
}
