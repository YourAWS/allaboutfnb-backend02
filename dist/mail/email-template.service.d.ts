export declare class EmailTemplateService {
    private baseStyles;
    private headerStyles;
    private buttonStyles;
    private footerStyles;
    generateEmailTemplate(options: {
        title: string;
        greeting?: string;
        content: string;
        button?: {
            text: string;
            url: string;
        };
        secondaryContent?: string;
    }): string;
    generatePlainTextTemplate(options: {
        greeting?: string;
        content: string;
        secondaryContent?: string;
    }): string;
}
