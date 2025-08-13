import { MailerService } from '@nestjs-modules/mailer'
import { Injectable } from '@nestjs/common'
import { CreateQuoteRequestDto } from 'src/supplier/dto/create-quote-request.dto'
import { User } from 'src/users/users.schema'
import { EmailTemplateService } from './email-template.service'
import { quoteRequestHtmlTable } from './quote-request-template'

const fromEmail = '"All about F&B" <enquiries@allaboutfnb.sg>'

@Injectable()
export class MailService {
	constructor(
		private mailerService: MailerService,
		private emailTemplateService: EmailTemplateService,
	) {}

	async sendUserConfirmation(user: User, approvalTokenURL: string) {
		try {
			const html = this.emailTemplateService.generateEmailTemplate({
				title: 'Confirm Your Email',
				greeting: `Hi <strong>${user.username}</strong>,`,
				content: `
          <p>Thank you for registering with AllaboutFnB.sg!</p>
          <p>Please click the button below to verify your email address:</p>
        `,
				button: {
					text: 'Verify Email',
					url: approvalTokenURL,
				},
				secondaryContent: `
          <p>Or you can use this link:</p>
          <p><a href="${approvalTokenURL}" style="word-break: break-all;">${approvalTokenURL}</a></p>
        `,
			})

			const text = this.emailTemplateService.generatePlainTextTemplate({
				greeting: `Hi ${user.username},`,
				content: `
          Thank you for registering with AllaboutFnB.sg!
          Please click the link below to verify your email address:
        `,
				secondaryContent: approvalTokenURL,
			})

			await this.mailerService.sendMail({
				to: user.username,
				from: fromEmail,
				subject: 'Confirm your Email',
				text,
				html,
			})
		} catch (err) {
			console.log('Email Error', JSON.stringify(err))
		}
	}

	async sendPasswordReset(user: User, resetTokenURL: string) {
		const html = this.emailTemplateService.generateEmailTemplate({
			title: 'Reset Your Password',
			greeting: `Hi <strong>${user.username}</strong>,`,
			content: `
        <p>Someone has requested a new password for the following account on <strong>AllaboutFnB.sg</strong>:</p>
        <p><strong>Username:</strong> ${user.username}</p>
        <p>If you didn't make this request, just ignore this email.</p>
        <p>To set up a new password for your AllaboutFnB account, click the button below:</p>
      `,
			button: {
				text: 'Reset Your Password',
				url: resetTokenURL,
			},
			secondaryContent: `
        <p>Or you can use this link:</p>
        <p><a href="${resetTokenURL}" style="word-break: break-all;">${resetTokenURL}</a></p>
      `,
		})

		const text = this.emailTemplateService.generatePlainTextTemplate({
			greeting: `Hi ${user.username},`,
			content: `
        Someone has requested a new password for your AllaboutFnB.sg account.
        Username: ${user.username}
        
        If you didn't make this request, just ignore this email.
        
        To reset your password, click the link below:
      `,
			secondaryContent: resetTokenURL,
		})

		await this.mailerService.sendMail({
			to: user.username,
			from: fromEmail,
			subject: 'Reset your password',
			text,
			html,
		})
	}

	async sendRedeemDetailsToSupplierAndSuperAdmin(
		email: string,
		supplierName: string,
		dealName: string,
		redeemEmail: string,
		redeemPhoneNumber: string,
	) {
		const html = this.emailTemplateService.generateEmailTemplate({
			title: 'Voucher Redemption Confirmation',
			content: `
        <p>Dear ${supplierName},</p>
        <p>You are receiving this email because ${redeemEmail} has successfully redeemed the promotional voucher you created with the Singapore F&B Business Network.</p>
        <p>The redemption details are as follows:</p>
        <p>Email: ${redeemEmail}</p>
        <p>Supplier Page: ${supplierName}</p>
        <p>Voucher Description: ${dealName}</p>
        <p>Phone Number: ${redeemPhoneNumber}</p>
        <p>Please feel free to reach out to the customer directly.</p>
      `,
		})

		await this.mailerService.sendMail({
			to: email,
			from: fromEmail,
			subject: 'Voucher Redemption Confirmation',
			html,
		})
	}

	async sendRedeemDetailsToUser(email: string, supplierName: string) {
		const html = this.emailTemplateService.generateEmailTemplate({
			title: 'Voucher Redemption Confirmation',
			content: `
        <p>Congratulations! You have successfully redeemed this voucher from AllaboutFnB.sg, Singapore's Food & Beverage Business Network.</p>
        <p>The company, ${supplierName}, has been notified of your redemption. You may contact them directly through our website to follow up, or, if you prefer, wait for their team to reach out to you as they have already received your notification.</p>
      `,
		})

		await this.mailerService.sendMail({
			to: email,
			from: fromEmail,
			subject: 'Voucher Redemption Confirmation',
			html,
		})
	}

	async sendWhatsappDetailsToSupplierAndSuperAdmin({
		supplierName,
		queriedUserPhone,
		qureiedUserEmail,
		superAdminEmail,
		supplierUrl, // We'll need to add this parameter
	}: {
		supplierName: string
		queriedUserPhone: string
		qureiedUserEmail: string
		superAdminEmail: string
		supplierUrl: string // Required supplier URL
	}) {
		
		// Use the supplier URL directly from the parameter
		const supplierLink = supplierUrl
		const html = this.emailTemplateService.generateEmailTemplate({
			title: 'WhatsApp Request Notification',
			content: `
				<p>Hello Allaboutfnb,</p>
				<p>
					<strong>${qureiedUserEmail}</strong> (telephone: <strong>${queriedUserPhone}</strong>) used whatsapp feature in following url 
					<a href="${supplierLink}" style="color: #0066cc; text-decoration: underline;">${supplierLink}</a> 
					and that listing is under the title <strong>${supplierName}</strong>
				</p>
			`,
		})

		await this.mailerService.sendMail({
			to: superAdminEmail,
			from: fromEmail,
			subject: `Conversion Alert: Whatsapp Request for ${supplierName}`,
			html,
		})
	}

	async sendDealCreatedBySupplierToSuperAdmin({
		supplierName,
		dealName,
		superAdminEmail,
	}: {
		supplierName: string
		dealName: string
		superAdminEmail: string
	}) {
		const html = this.emailTemplateService.generateEmailTemplate({
			title: 'New Deal Created',
			content: `
        <p>Hello Allaboutfnb,</p>
        <p>
          Supplier: <b>${supplierName}</b> created a new deal: <b>${dealName}</b>.
        </p>
      `,
		})

		await this.mailerService.sendMail({
			to: superAdminEmail,
			from: fromEmail,
			subject: `Deal Created - ${dealName}`,
			html,
		})
	}

	async sendQuoteRequestToSupplier({
		email,
		createQuoteRequest,
	}: {
		email: string
		createQuoteRequest: CreateQuoteRequestDto
	}) {
		const mailMessage = `
      <div style="${this.emailTemplateService['baseStyles']}">
        <h2 style="${
			this.emailTemplateService['headerStyles']
		}">Quote Request</h2>
        <p>Hello from Singapore F&B Business Network,</p>
        <p>You have received a request for quotation from a user. Please refer to the information as provided. You may call to clarify with the user if there are any queries.</p>
        <p><strong>DO NOT HIT REPLY TO THIS E-MAIL. PLEASE SEND YOUR QUOTATION TO THE USER DIRECTLY WITH THE PROVIDED E-MAIL.</strong></p>
        ${quoteRequestHtmlTable(createQuoteRequest)}
        <hr style="margin-top: 20px;">
        <p style="${this.emailTemplateService['footerStyles']}">
          If you need help, please contact our support team.<br>
          &copy; ${new Date().getFullYear()} AllaboutFnB.sg. All rights reserved.
        </p>
      </div>
    `

		try {
			await this.mailerService.sendMail({
				to: email,
				from: fromEmail,
				subject: `Quote Request (Singapore F&B Business Network - AllaboutFnb.sg)`,
				html: mailMessage,
			})
		} catch (error) {
			console.error('Failed to send email:', error)
		}
	}

	async sendQuoteRequestToUser({
		email,
		createQuoteRequest,
	}: {
		email: string
		createQuoteRequest: CreateQuoteRequestDto
	}) {
		const mailMessage = `
      <div style="${this.emailTemplateService['baseStyles']}">
        <h2 style="${
			this.emailTemplateService['headerStyles']
		}">Quote Request Received</h2>
        <p>Hi,</p>
        <p>Your request for <strong>${
			createQuoteRequest.categoryName
		}</strong> quotation with the following information provided has been received. Wait for the suppliers to get back to you with their quotations. Remember to check spam/junk folder if you do not receive any quotations.</p>
        ${quoteRequestHtmlTable(createQuoteRequest)}
        <p>Note: Quotation comparsion is one of the steps for services or products one may need. There are many other factors which are of equally or more important conisderations. For example, reviews, quality, services, efficiency, effectiveness, longevity, etc. Please do your due diligence before making a decision.</p>
        <p>Thank you for using the Singapore F&B Business Network!</p>
        <hr style="margin-top: 20px;">
        <p style="${this.emailTemplateService['footerStyles']}">
          If you need help, please contact our support team.<br>
          &copy; ${new Date().getFullYear()} AllaboutFnB.sg. All rights reserved.
        </p>
      </div>
    `

		try {
			await this.mailerService.sendMail({
				to: email,
				from: fromEmail,
				subject: `Quote Request (Singapore F&B Business Network - AllaboutFnb.sg)`,
				html: mailMessage,
			})
		} catch (error) {
			console.error('Failed to send email:', error)
		}
	}

	async sendContactUsEmail({
		superAdminEmail,
		email,
		name,
		phone,
		subject,
		message,
	}: {
		superAdminEmail: string
		email: string
		name: string
		phone: string
		subject: string
		message: string
	}) {
		const mailMessage = `
      <div style="${this.emailTemplateService['baseStyles']}">
        <h2 style="${
			this.emailTemplateService['headerStyles']
		}">Contact Us Request</h2>
        <p>Hello from Singapore F&B Business Network,</p>
        <p>You have received a contact us request from a user. Please refer to the information as provided. You may call to clarify with the user if there are any queries.</p>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #eee;">
              <th style="padding: 8px; border: 1px solid #ddd;">Field</th>
              <th style="padding: 8px; border: 1px solid #ddd;">Value</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Name</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Email</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${email}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Phone</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${phone}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Subject</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${subject}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Message</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${message}</td>
            </tr>
          </tbody>
        </table>
        <hr style="margin-top: 20px;">
        <p style="${this.emailTemplateService['footerStyles']}">
          If you need help, please contact our support team.<br>
          &copy; ${new Date().getFullYear()} AllaboutFnB.sg. All rights reserved.
        </p>
      </div>
    `

		try {
			await this.mailerService.sendMail({
				to: superAdminEmail,
				from: fromEmail,
				subject: `Contact Us Request (Singapore F&B Business Network - AllaboutFnb.sg)`,
				html: mailMessage,
			})
		} catch (error) {
			console.error('Failed to send email:', error)
		}
	}

	async sendAddListingEmail({
		superAdminEmail,
		companyName,
		companyTelephone,
		companyRegistrationNumber,
		companyFax,
		companyAddress,
		postalCode,
		companyEmailAddress,
		companyWebsite,
		companyProfileSummary,
		contactPersonName,
	}: {
		superAdminEmail: string
		companyName: string
		companyTelephone: string
		companyRegistrationNumber?: string
		companyFax?: string
		companyAddress: string
		postalCode: string
		companyEmailAddress: string
		companyWebsite: string
		companyProfileSummary: string
		contactPersonName: string
	}) {
		const mailMessage = `
      <div style="${this.emailTemplateService['baseStyles']}">
        <h2 style="${
			this.emailTemplateService['headerStyles']
		}">New Listing Request</h2>
        <p>Hello from Singapore F&B Business Network,</p>
        <p>You have received an "Add Listing" request from a user. Please refer to the information below. You may call to clarify with the user if there are any queries.</p>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #eee;">
              <th style="padding: 8px; border: 1px solid #ddd;">Field</th>
              <th style="padding: 8px; border: 1px solid #ddd;">Value</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Company Name</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${companyName}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Company Telephone</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${companyTelephone}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Company Registration Number</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${
					companyRegistrationNumber || 'N/A'
				}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Company Fax</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${
					companyFax || 'N/A'
				}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Company Address</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${companyAddress}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Postal Code</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${postalCode}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Company Email Address</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${companyEmailAddress}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Company Website</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${companyWebsite}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Company Profile Summary</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${companyProfileSummary}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Contact Person Name</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${contactPersonName}</td>
            </tr>
          </tbody>
        </table>
        <hr style="margin-top: 20px;">
        <p style="${this.emailTemplateService['footerStyles']}">
          If you need help, please contact our support team.<br>
          &copy; ${new Date().getFullYear()} AllaboutFnB.sg. All rights reserved.
        </p>
      </div>
    `

		await this.mailerService.sendMail({
			to: superAdminEmail,
			from: fromEmail,
			subject: `New Listing Request (Singapore F&B Business Network - AllaboutFnb.sg)`,
			html: mailMessage,
		})
	}

	async sendExpiryNotificationEmail(adminEmail: string, suppliers: any[]) {
		const html = this.emailTemplateService.generateEmailTemplate({
			title: 'Supplier Expiry Notification',
			content: `
        <p>The following suppliers are expiring within the next 7 days:</p>
        <ul>
          ${suppliers
				.map(
					(supplier) =>
						`<li><strong>${supplier.name}</strong> - Expires on: ${supplier.expiryDate}</li>`,
				)
				.join('')}
        </ul>
        <p>Please review these suppliers and take appropriate action.</p>
      `,
		})

		await this.mailerService.sendMail({
			to: adminEmail,
			from: fromEmail,
			subject: 'Supplier Expiry Notification',
			html,
		})
	}

	async sendBusinessCreatedToSuperAdmin({
		businessName,
		userEmail,
		superAdminEmail,
	}: {
		businessName: string
		userEmail: string
		superAdminEmail: string
	}) {
		const html = this.emailTemplateService.generateEmailTemplate({
			title: 'New Business Created',
			content: `
        <p>Hello Allaboutfnb,</p>
        <p>
          A new business has been created and requires your approval:
          <br>
          <b>Name:</b> ${businessName}
          <br>
          <b>Email:</b> ${userEmail}
        </p>
        <p>Please review and approve this business on the admin dashboard.</p>
      `,
		})

		await this.mailerService.sendMail({
			to: superAdminEmail,
			from: fromEmail,
			subject: `New Business Created - ${businessName}`,
			html,
		})
	}

	async sendBusinessApprovalNotification(
		userEmail: string,
		businessName: string,
	) {
		const html = this.emailTemplateService.generateEmailTemplate({
			title: 'Business Approval Notification',
			content: `
        <p>Hello,</p>
        <p>Congratulations! Your business <b>${businessName}</b> has been approved.</p>
      `,
		})

		await this.mailerService.sendMail({
			to: userEmail,
			from: fromEmail,
			subject: `Your Business Has Been Approved - ${businessName}`,
			html,
		})
	}
}
