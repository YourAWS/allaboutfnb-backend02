import { Model } from 'mongoose';
import { Whatsapp, WhatsappDocument } from './schemas/whatsapp.schema';
import { CreateWhatsappDto } from './dto/create-whatsapp.dto';
import { MailService } from 'src/mail/mail.service';
import { SupplierService } from 'src/supplier/supplier.service';
import { userDocument } from 'src/users/users.schema';
export declare class WhatsappService {
    private whatsappModel;
    private readonly mailService;
    private readonly supplierService;
    private userModel;
    constructor(whatsappModel: Model<WhatsappDocument>, mailService: MailService, supplierService: SupplierService, userModel: Model<userDocument>);
    create(createWhatsappDto: CreateWhatsappDto): Promise<Whatsapp>;
}
