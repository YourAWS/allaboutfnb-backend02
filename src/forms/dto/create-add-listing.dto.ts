import { IsString, IsEmail, IsOptional } from 'class-validator'

export class CreateAddListingDto {
	@IsString()
	readonly companyName: string

	@IsString()
	readonly companyTelephone: string

	@IsOptional()
	@IsString()
	readonly companyRegistrationNumber?: string

	@IsOptional()
	@IsString()
	readonly companyFax?: string

	@IsString()
	readonly companyAddress: string

	@IsString()
	readonly postalCode: string

	@IsEmail()
	readonly companyEmailAddress: string

	@IsString()
	readonly companyWebsite: string

	@IsString()
	readonly companyProfileSummary: string

	@IsString()
	readonly contactPersonName: string
}
