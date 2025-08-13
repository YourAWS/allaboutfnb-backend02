/// <reference types="multer" />
import { DealService } from './deal.service';
import { Deal } from './deal.schema';
import { CreateDealDto } from './dto/create-deal.dto';
import { UpdateDealDto } from './dto/update-deal.dto';
import { UserType } from 'src/users/types/user';
import { RedeemDetailsDto } from './dto/redeem-details.dto';
export declare class DealController {
    private readonly dealService;
    constructor(dealService: DealService);
    create(createDealDto: CreateDealDto, user: UserType): Promise<Deal>;
    findAll(): Promise<Deal[]>;
    findOne(id: string): Promise<Deal>;
    update(id: string, updateDealDto: UpdateDealDto, user: UserType): Promise<Deal>;
    remove(id: string, user: UserType): Promise<Deal>;
    uploaddealImage(image: Express.Multer.File[], user: UserType, dealId: string): Promise<any>;
    deletedealImage(user: UserType, dealId: string): Promise<any>;
    redeemDeal(user: UserType, dealId: string, redeemDetails: RedeemDetailsDto): Promise<any>;
    approveDeal(dealId: string): Promise<any>;
}
