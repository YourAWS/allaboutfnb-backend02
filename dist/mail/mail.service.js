"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const mailer_1 = require("@nestjs-modules/mailer");
const common_1 = require("@nestjs/common");
const email_template_service_1 = require("./email-template.service");
const quote_request_template_1 = require("./quote-request-template");
const fromEmail = '"All artabout F&B" <enquiriesart@allaboutfnb.sg>';
let MailService = class MailService {
    constructor(mailerService, emailTemplateService) {
        this.mailerService = mailerService;
        this.emailTemplateService = emailTemplateService;
    }
    async sendUserConfirmation(user, approvalTokenURL) {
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
            });
            const text = this.emailTemplateService.generatePlainTextTemplate({
                greeting: `Hi ${user.username},`,
                content: `
          Thank you for registering with AllaboutFnB.sg!
          Please click the link below to verify your email address:
        `,
                secondaryContent: approvalTokenURL,
            });
            await this.mailerService.sendMail({
                to: user.username,
                from: fromEmail,
                subject: 'Confirm your Email',
                text,
                html,
            });
        }
        catch (err) {
            console.log('Email Error', JSON.stringify(err));
        }
    }
    async sendPasswordReset(user, resetTokenURL) {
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
        });
        const text = this.emailTemplateService.generatePlainTextTemplate({
            greeting: `Hi ${user.username},`,
            content: `
        Someone has requested a new password for your AllaboutFnB.sg account.
        Username: ${user.username}
        
        If you didn't make this request, just ignore this email.
        
        To reset your password, click the link below:
      `,
            secondaryContent: resetTokenURL,
        });
        await this.mailerService.sendMail({
            to: user.username,
            from: fromEmail,
            subject: 'Reset your password',
            text,
            html,
        });
    }
    async sendRedeemDetailsToSupplierAndSuperAdmin(email, supplierName, dealName, redeemEmail, redeemPhoneNumber) {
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
        });
        await this.mailerService.sendMail({
            to: email,
            from: fromEmail,
            subject: 'Voucher Redemption Confirmation',
            html,
        });
    }
    async sendRedeemDetailsToUser(email, supplierName) {
        const html = this.emailTemplateService.generateEmailTemplate({
            title: 'Voucher Redemption Confirmation',
            content: `
        <p>Congratulations! You have successfully redeemed this voucher from AllaboutFnB.sg, Singapore's Food & Beverage Business Network.</p>
        <p>The company, ${supplierName}, has been notified of your redemption. You may contact them directly through our website to follow up, or, if you prefer, wait for their team to reach out to you as they have already received your notification.</p>
      `,
        });
        await this.mailerService.sendMail({
            to: email,
            from: fromEmail,
            subject: 'Voucher Redemption Confirmation',
            html,
        });
    }
    async sendWhatsappDetailsToSupplierAndSuperAdmin({ supplierName, queriedUserPhone, qureiedUserEmail, superAdminEmail, }) {
        const html = this.emailTemplateService.generateEmailTemplate({
            title: 'WhatsApp Request Notification',
            content: `
        <p>Hello Allaboutfnb,</p>
        <p>
          ${qureiedUserEmail} having telephone <b>${queriedUserPhone}</b> used the WhatsApp feature for supplier: <b>${supplierName}</b>.
        </p>
      `,
        });
        await this.mailerService.sendMail({
            to: superAdminEmail,
            from: fromEmail,
            subject: `Conversion Alert: Whatsapp Request for ${supplierName}`,
            html,
        });
    }
    async sendDealCreatedBySupplierToSuperAdmin({ supplierName, dealName, superAdminEmail, }) {
        const html = this.emailTemplateService.generateEmailTemplate({
            title: 'New Deal Created',
            content: `
        <p>Hello Allaboutfnb,</p>
        <p>
          Supplier: <b>${supplierName}</b> created a new deal: <b>${dealName}</b>.
        </p>
      `,
        });
        await this.mailerService.sendMail({
            to: superAdminEmail,
            from: fromEmail,
            subject: `Deal Created - ${dealName}`,
            html,
        });
    }
    async sendQuoteRequestToSupplier({ email, createQuoteRequest, }) {
        const mailMessage = `
      <div style="${this.emailTemplateService['baseStyles']}">
        <h2 style="${this.emailTemplateService['headerStyles']}">Quote Request</h2>
        <p>Hello from Singapore F&B Business Network,</p>
        <p>You have received a request for quotation from a user. Please refer to the information as provided. You may call to clarify with the user if there are any queries.</p>
        <p><strong>DO NOT HIT REPLY TO THIS E-MAIL. PLEASE SEND YOUR QUOTATION TO THE USER DIRECTLY WITH THE PROVIDED E-MAIL.</strong></p>
        ${(0, quote_request_template_1.quoteRequestHtmlTable)(createQuoteRequest)}
        <hr style="margin-top: 20px;">
        <p style="${this.emailTemplateService['footerStyles']}">
          If you need help, please contact our support team.<br>
          &copy; ${new Date().getFullYear()} AllaboutFnB.sg. All rights reserved.
        </p>
      </div>
    `;
        try {
            await this.mailerService.sendMail({
                to: email,
                from: fromEmail,
                subject: `Quote Request (Singapore F&B Business Network - AllaboutFnb.sg)`,
                html: mailMessage,
            });
        }
        catch (error) {
            console.error('Failed to send email:', error);
        }
    }
    async sendQuoteRequestToUser({ email, createQuoteRequest, }) {
        const mailMessage = `
      <div style="${this.emailTemplateService['baseStyles']}">
        <h2 style="${this.emailTemplateService['headerStyles']}">Quote Request Received</h2>
        <p>Hi,</p>
        <p>Your request for <strong>${createQuoteRequest.categoryName}</strong> quotation with the following information provided has been received. Wait for the suppliers to get back to you with their quotations. Remember to check spam/junk folder if you do not receive any quotations.</p>
        ${(0, quote_request_template_1.quoteRequestHtmlTable)(createQuoteRequest)}
        <p>Note: Quotation comparsion is one of the steps for services or products one may need. There are many other factors which are of equally or more important conisderations. For example, reviews, quality, services, efficiency, effectiveness, longevity, etc. Please do your due diligence before making a decision.</p>
        <p>Thank you for using the Singapore F&B Business Network!</p>
        <hr style="margin-top: 20px;">
        <p style="${this.emailTemplateService['footerStyles']}">
          If you need help, please contact our support team.<br>
          &copy; ${new Date().getFullYear()} AllaboutFnB.sg. All rights reserved.
        </p>
      </div>
    `;
        try {
            await this.mailerService.sendMail({
                to: email,
                from: fromEmail,
                subject: `Quote Request (Singapore F&B Business Network - AllaboutFnb.sg)`,
                html: mailMessage,
            });
        }
        catch (error) {
            console.error('Failed to send email:', error);
        }
    }
    async sendContactUsEmail({ superAdminEmail, email, name, phone, subject, message, }) {
        const mailMessage = `
      <div style="${this.emailTemplateService['baseStyles']}">
        <h2 style="${this.emailTemplateService['headerStyles']}">Contact Us Request</h2>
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
    `;
        try {
            await this.mailerService.sendMail({
                to: superAdminEmail,
                from: fromEmail,
                subject: `Contact Us Request (Singapore F&B Business Network - AllaboutFnb.sg)`,
                html: mailMessage,
            });
        }
        catch (error) {
            console.error('Failed to send email:', error);
        }
    }
    async sendAddListingEmail({ superAdminEmail, companyName, companyTelephone, companyRegistrationNumber, companyFax, companyAddress, postalCode, companyEmailAddress, companyWebsite, companyProfileSummary, contactPersonName, }) {
        const mailMessage = `
      <div style="${this.emailTemplateService['baseStyles']}">
        <h2 style="${this.emailTemplateService['headerStyles']}">New Listing Request</h2>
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
              <td style="padding: 8px; border: 1px solid #ddd;">${companyRegistrationNumber || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #ddd;">Company Fax</td>
              <td style="padding: 8px; border: 1px solid #ddd;">${companyFax || 'N/A'}</td>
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
    `;
        await this.mailerService.sendMail({
            to: superAdminEmail,
            from: fromEmail,
            subject: `New Listing Request (Singapore F&B Business Network - AllaboutFnb.sg)`,
            html: mailMessage,
        });
    }
    async sendExpiryNotificationEmail(adminEmail, suppliers) {
        const html = this.emailTemplateService.generateEmailTemplate({
            title: 'Supplier Expiry Notification',
            content: `
        <p>The following suppliers are expiring within the next 7 days:</p>
        <ul>
          ${suppliers
                .map((supplier) => `<li><strong>${supplier.name}</strong> - Expires on: ${supplier.expiryDate}</li>`)
                .join('')}
        </ul>
        <p>Please review these suppliers and take appropriate action.</p>
      `,
        });
        await this.mailerService.sendMail({
            to: adminEmail,
            from: fromEmail,
            subject: 'Supplier Expiry Notification',
            html,
        });
    }
    async sendBusinessCreatedToSuperAdmin({ businessName, userEmail, superAdminEmail, }) {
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
        });
        await this.mailerService.sendMail({
            to: superAdminEmail,
            from: fromEmail,
            subject: `New Business Created - ${businessName}`,
            html,
        });
    }
    async sendBusinessApprovalNotification(userEmail, businessName) {
        const html = this.emailTemplateService.generateEmailTemplate({
            title: 'Business Approval Notification',
            content: `
        <p>Hello,</p>
        <p>Congratulations! Your business <b>${businessName}</b> has been approved.</p>
      `,
        });
        await this.mailerService.sendMail({
            to: userEmail,
            from: fromEmail,
            subject: `Your Business Has Been Approved - ${businessName}`,
            html,
        });
    }
};
MailService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [mailer_1.MailerService,
        email_template_service_1.EmailTemplateService])
], MailService);
exports.MailService = MailService;
//# sourceMappingURL=mail.service.js.map