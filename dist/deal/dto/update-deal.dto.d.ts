import { Types } from 'mongoose';
import { RedeemDetailsDto } from './redeem-details.dto';
export declare class UpdateDealDto {
    readonly name?: string;
    readonly description?: string;
    readonly isApproved: boolean;
    readonly image?: string;
    readonly supplier?: Types.ObjectId;
    readonly redeemDetails?: RedeemDetailsDto;
    readonly isFeatured?: boolean;
    readonly isDraft?: boolean;
}
