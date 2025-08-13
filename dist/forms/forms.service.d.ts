import { Model } from 'mongoose';
import { ContactUs, ContactUsDocument } from './schemas/contact-us.schema';
import { CreateContactUsDto } from './dto/create-contact-us.dto';
import { MailService } from 'src/mail/mail.service';
import { userDocument } from 'src/users/users.schema';
import { CreateAddListingDto } from './dto/create-add-listing.dto';
import { AddListingDocument } from './schemas/add-listing.schema';
export declare class FormsService {
    private contactUsModel;
    private userModel;
    private addListingModel;
    private readonly mailService;
    constructor(contactUsModel: Model<ContactUsDocument>, userModel: Model<userDocument>, addListingModel: Model<AddListingDocument>, mailService: MailService);
    createContactUs(createContactUsDto: CreateContactUsDto): Promise<ContactUs>;
    createAddListing(createAddListingDto: CreateAddListingDto): Promise<any>;
}
