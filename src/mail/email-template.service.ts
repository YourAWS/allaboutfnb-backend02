// email-template.service.ts
import { Injectable } from '@nestjs/common'

@Injectable()
export class EmailTemplateService {
	private baseStyles = `
    font-family: Arial, sans-serif; 
    max-width: 600px; 
    margin: auto; 
    border: 1px solid #ddd; 
    padding: 20px; 
    border-radius: 5px;
  `

	private headerStyles = `
    text-align: center; 
    color: #333;
  `

	private buttonStyles = `
    display: inline-block; 
    padding: 10px 20px; 
    background-color: #007bff; 
    color: #fff; 
    text-decoration: none; 
    font-size: 16px; 
    border-radius: 5px;
  `

	private footerStyles = `
    text-align: center; 
    font-size: 12px; 
    color: #888;
  `

	generateEmailTemplate(options: {
		title: string
		greeting?: string
		content: string
		button?: {
			text: string
			url: string
		}
		secondaryContent?: string
	}): string {
		const currentYear = new Date().getFullYear()

		return `
      <div style="${this.baseStyles}">
        <h2 style="${this.headerStyles}">${options.title}</h2>
        ${options.greeting ? `<p>${options.greeting}</p>` : ''}
        ${options.content}
        ${
			options.button
				? `
              <div style="text-align: center; margin: 20px 0;">
                <a href="${options.button.url}" style="${this.buttonStyles}">
                  ${options.button.text}
                </a>
              </div>
            `
				: ''
		}
        ${options.secondaryContent ? `<p>${options.secondaryContent}</p>` : ''}
        <hr style="margin-top: 20px;">
        <p style="${this.footerStyles}">
          If you need help, please contact our support team.<br>
          &copy; ${currentYear} AllaboutFnB.sg. All rights reserved.
        </p>
      </div>
    `
	}

	generatePlainTextTemplate(options: {
		greeting?: string
		content: string
		secondaryContent?: string
	}): string {
		return `
      ${options.greeting ? `${options.greeting}\n\n` : ''}
      ${options.content}
      ${options.secondaryContent ? `\n\n${options.secondaryContent}` : ''}
      
      If you need help, please contact support.
      
      AllaboutFnB.sg
    `
	}
}
