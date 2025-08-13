import { Controller, Post, Body } from '@nestjs/common'
import { FormsService } from './forms.service'
import { CreateContactUsDto } from './dto/create-contact-us.dto'
import { CreateAddListingDto } from './dto/create-add-listing.dto'

@Controller('forms')
export class FormsController {
	constructor(private readonly formsService: FormsService) {}

	@Post('contact-us')
	async createContactUs(@Body() createContactUsDto: CreateContactUsDto) {
		return this.formsService.createContactUs(createContactUsDto)
	}

	@Post('add-listing')
	async addListing(@Body() createAddListingDto: CreateAddListingDto) {
		return this.formsService.createAddListing(createAddListingDto)
	}
}
