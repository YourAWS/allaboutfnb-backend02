import { FormsService } from './forms.service';
import { CreateContactUsDto } from './dto/create-contact-us.dto';
import { CreateAddListingDto } from './dto/create-add-listing.dto';
export declare class FormsController {
    private readonly formsService;
    constructor(formsService: FormsService);
    createContactUs(createContactUsDto: CreateContactUsDto): Promise<import("./schemas/contact-us.schema").ContactUs>;
    addListing(createAddListingDto: CreateAddListingDto): Promise<any>;
}
