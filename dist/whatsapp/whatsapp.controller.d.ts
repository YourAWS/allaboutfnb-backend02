import { WhatsappService } from './whatsapp.service';
import { CreateWhatsappDto } from './dto/create-whatsapp.dto';
import { Whatsapp } from './schemas/whatsapp.schema';
export declare class WhatsappController {
    private readonly whatsappService;
    constructor(whatsappService: WhatsappService);
    create(createWhatsappDto: CreateWhatsappDto): Promise<Whatsapp>;
}
