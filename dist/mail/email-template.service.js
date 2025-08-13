"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailTemplateService = void 0;
const common_1 = require("@nestjs/common");
let EmailTemplateService = class EmailTemplateService {
    constructor() {
        this.baseStyles = `
    font-family: Arial, sans-serif; 
    max-width: 600px; 
    margin: auto; 
    border: 1px solid #ddd; 
    padding: 20px; 
    border-radius: 5px;
  `;
        this.headerStyles = `
    text-align: center; 
    color: #333;
  `;
        this.buttonStyles = `
    display: inline-block; 
    padding: 10px 20px; 
    background-color: #007bff; 
    color: #fff; 
    text-decoration: none; 
    font-size: 16px; 
    border-radius: 5px;
  `;
        this.footerStyles = `
    text-align: center; 
    font-size: 12px; 
    color: #888;
  `;
    }
    generateEmailTemplate(options) {
        const currentYear = new Date().getFullYear();
        return `
      <div style="${this.baseStyles}">
        <h2 style="${this.headerStyles}">${options.title}</h2>
        ${options.greeting ? `<p>${options.greeting}</p>` : ''}
        ${options.content}
        ${options.button
            ? `
              <div style="text-align: center; margin: 20px 0;">
                <a href="${options.button.url}" style="${this.buttonStyles}">
                  ${options.button.text}
                </a>
              </div>
            `
            : ''}
        ${options.secondaryContent ? `<p>${options.secondaryContent}</p>` : ''}
        <hr style="margin-top: 20px;">
        <p style="${this.footerStyles}">
          If you need help, please contact our support team.<br>
          &copy; ${currentYear} AllaboutFnB.sg. All rights reserved.
        </p>
      </div>
    `;
    }
    generatePlainTextTemplate(options) {
        return `
      ${options.greeting ? `${options.greeting}\n\n` : ''}
      ${options.content}
      ${options.secondaryContent ? `\n\n${options.secondaryContent}` : ''}
      
      If you need help, please contact support.
      
      AllaboutFnB.sg
    `;
    }
};
EmailTemplateService = __decorate([
    (0, common_1.Injectable)()
], EmailTemplateService);
exports.EmailTemplateService = EmailTemplateService;
//# sourceMappingURL=email-template.service.js.map