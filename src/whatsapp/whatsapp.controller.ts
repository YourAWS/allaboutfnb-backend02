import { Body, Controller, Post } from '@nestjs/common'
import { WhatsappService } from './whatsapp.service'
import { CreateWhatsappDto } from './dto/create-whatsapp.dto'
import { Whatsapp } from './schemas/whatsapp.schema'

@Controller('whatsapp')
export class WhatsappController {
	constructor(private readonly whatsappService: WhatsappService) {}

	@Post()
	async create(
		@Body() createWhatsappDto: CreateWhatsappDto,
	): Promise<Whatsapp> {
		return this.whatsappService.create(createWhatsappDto)
	}
}
