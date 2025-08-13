/// <reference types="multer" />
import { Model } from 'mongoose';
import { Deal, DealDocument } from './deal.schema';
import { CreateDealDto } from './dto/create-deal.dto';
import { UpdateDealDto } from './dto/update-deal.dto';
import { UserType } from 'src/users/types/user';
import { S3Service } from 'src/s3/s3.service';
import { RedeemDetailsDto } from './dto/redeem-details.dto';
import { SupplierDocument } from 'src/supplier/supplier.schema';
import { MailService } from 'src/mail/mail.service';
import { userDocument } from 'src/users/users.schema';
export declare class DealService {
    private dealModel;
    private supplierModel;
    private userModel;
    private readonly s3Service;
    private readonly mailService;
    constructor(dealModel: Model<DealDocument>, supplierModel: Model<SupplierDocument>, userModel: Model<userDocument>, s3Service: S3Service, mailService: MailService);
    create(createDealDto: CreateDealDto, user: UserType): Promise<Deal>;
    findAll(): Promise<Deal[]>;
    findOne(id: string): Promise<Deal>;
    update(id: string, updateDealDto: UpdateDealDto, user: UserType): Promise<Deal>;
    remove(id: string, user: UserType): Promise<Deal>;
    uploadDealImage(image: Express.Multer.File[], user: UserType, dealId: string): Promise<any>;
    deleteDealImage(user: UserType, dealId: string): Promise<any>;
    redeemDeal(user: UserType, dealId: string, redeemDetails: RedeemDetailsDto): Promise<any>;
    approveDeal(dealId: string): Promise<any>;
}
