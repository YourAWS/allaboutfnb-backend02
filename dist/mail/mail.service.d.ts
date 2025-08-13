import { MailerService } from '@nestjs-modules/mailer';
import { CreateQuoteRequestDto } from 'src/supplier/dto/create-quote-request.dto';
import { User } from 'src/users/users.schema';
import { EmailTemplateService } from './email-template.service';
export declare class MailService {
    private mailerService;
    private emailTemplateService;
    constructor(mailerService: MailerService, emailTemplateService: EmailTemplateService);
    sendUserConfirmation(user: User, approvalTokenURL: string): Promise<void>;
    sendPasswordReset(user: User, resetTokenURL: string): Promise<void>;
    sendRedeemDetailsToSupplierAndSuperAdmin(email: string, supplierName: string, dealName: string, redeemEmail: string, redeemPhoneNumber: string): Promise<void>;
    sendRedeemDetailsToUser(email: string, supplierName: string): Promise<void>;
    sendWhatsappDetailsToSupplierAndSuperAdmin({ supplierName, queriedUserPhone, qureiedUserEmail, superAdminEmail, }: {
        supplierName: string;
        queriedUserPhone: string;
        qureiedUserEmail: string;
        superAdminEmail: string;
    }): Promise<void>;
    sendDealCreatedBySupplierToSuperAdmin({ supplierName, dealName, superAdminEmail, }: {
        supplierName: string;
        dealName: string;
        superAdminEmail: string;
    }): Promise<void>;
    sendQuoteRequestToSupplier({ email, createQuoteRequest, }: {
        email: string;
        createQuoteRequest: CreateQuoteRequestDto;
    }): Promise<void>;
    sendQuoteRequestToUser({ email, createQuoteRequest, }: {
        email: string;
        createQuoteRequest: CreateQuoteRequestDto;
    }): Promise<void>;
    sendContactUsEmail({ superAdminEmail, email, name, phone, subject, message, }: {
        superAdminEmail: string;
        email: string;
        name: string;
        phone: string;
        subject: string;
        message: string;
    }): Promise<void>;
    sendAddListingEmail({ superAdminEmail, companyName, companyTelephone, companyRegistrationNumber, companyFax, companyAddress, postalCode, companyEmailAddress, companyWebsite, companyProfileSummary, contactPersonName, }: {
        superAdminEmail: string;
        companyName: string;
        companyTelephone: string;
        companyRegistrationNumber?: string;
        companyFax?: string;
        companyAddress: string;
        postalCode: string;
        companyEmailAddress: string;
        companyWebsite: string;
        companyProfileSummary: string;
        contactPersonName: string;
    }): Promise<void>;
    sendExpiryNotificationEmail(adminEmail: string, suppliers: any[]): Promise<void>;
    sendBusinessCreatedToSuperAdmin({ businessName, userEmail, superAdminEmail, }: {
        businessName: string;
        userEmail: string;
        superAdminEmail: string;
    }): Promise<void>;
    sendBusinessApprovalNotification(userEmail: string, businessName: string): Promise<void>;
}
