import { HttpException, Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import { Whatsapp, WhatsappDocument } from './schemas/whatsapp.schema'
import { CreateWhatsappDto } from './dto/create-whatsapp.dto'
import { MailService } from 'src/mail/mail.service'
import { SupplierService } from 'src/supplier/supplier.service'
import { ROLES } from 'src/auth/role.enum'
import { User, userDocument } from 'src/users/users.schema'

@Injectable()
export class WhatsappService {
        constructor(
                // @ts-ignore
                @InjectModel(Whatsapp.name)
                private whatsappModel: Model<WhatsappDocument>,
                private readonly mailService: MailService,
                private readonly supplierService: SupplierService,
                //@ts-ignore
                @InjectModel(User.name)
                private userModel: Model<userDocument>,
        ) {}

        async create(createWhatsappDto: CreateWhatsappDto): Promise<Whatsapp> {
                const supplier = await this.supplierService.findOne(
                        createWhatsappDto.supplier.toString(),
                )
                if (!supplier) {
                        throw new HttpException('Supplier not found', 404)
                }
                const createdWhatsapp = new this.whatsappModel(createWhatsappDto)

                // Find all users with the role SUPER_ADMIN
                //const superAdmins = await this.userModel.find({
                //      role: ROLES.SUPER_ADMIN,
                //})

                // Collect all email addresses of super admin
                //const emails = superAdmins.map((admin) => admin.username)

				// Generate supplier URL using the same pattern as the frontend
				const supplierUrl = `https://new.frontend.allaboutfnb.sg/en/supplier/${supplier.slug}`
                const emails = ['chat.allaboutfnb@gmail.com','teamyouraws@gmail.com']

                for (const email of emails) {
                        await this.mailService.sendWhatsappDetailsToSupplierAndSuperAdmin({
                                supplierName: supplier.name,
                                queriedUserPhone: createWhatsappDto.phone,
                                qureiedUserEmail: createWhatsappDto.email,
                                superAdminEmail: email,
								supplierUrl: supplierUrl, 
                        })
                }

                return createdWhatsapp.save()
        }
}