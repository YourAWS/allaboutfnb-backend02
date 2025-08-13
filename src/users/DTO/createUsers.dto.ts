import { Transform } from 'class-transformer'
import {
	IsEmail,
	IsOptional,
	Length,
	IsIn,
	IsPhoneNumber,
	IsPostalCode,
	IsBoolean,
} from 'class-validator'

export class createUserDto {
	@IsEmail()
	username: string

	@Length(5, 25)
	password: string

	@IsIn(['superadmin', 'admin', 'supplier', 'customer'])
	role = 'customer'

	@IsOptional()
	firstName: string

	@IsOptional()
	lastName: string

	@IsOptional()
	company: string

	@IsOptional()
	@IsPhoneNumber('SG', {
		message: 'Phone number must be a valid Singaporean number',
	})
	phoneNumber: string

	@IsOptional()
	country: string

	@IsOptional()
	city: string

	@IsOptional()
	streetAddress: string

	@IsPostalCode()
	@IsOptional()
	postalCode: string

	@IsBoolean()
	@Transform(({ value }) => {
		if (value === 'true') return true
		if (value === 'false') return false
		return value
	})
	isApproved: boolean

	@IsOptional()
	userphoto: string

	@IsOptional()
	approvalToken: string

	@IsOptional()
	origin?: string

	@IsOptional()
	approvalTokenURL: string
}
