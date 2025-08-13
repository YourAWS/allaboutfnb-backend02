import { CreateQuoteRequestDto } from 'src/supplier/dto/create-quote-request.dto'

export const quoteRequestHtmlTable = (
	createQuoteRequest: CreateQuoteRequestDto,
) => {
	return `<table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background-color: #eee;">
                        <th style="padding: 8px; border: 1px solid #ddd;">Field</th>
                        <th style="padding: 8px; border: 1px solid #ddd;">Value</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;">Name</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${
							createQuoteRequest.name
						}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;">Number</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${
							createQuoteRequest.number
						}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;">Email</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${
							createQuoteRequest.email
						}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;">Company Name</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${
							createQuoteRequest.companyName
						}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;">Business Type</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${
							createQuoteRequest.businessType
						}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;">Miscellaneous Details</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">${
							createQuoteRequest.miscellaneousDetails
						}</td>
                    </tr>

                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;">Subcategories</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">
                            ${createQuoteRequest.subcategoriesName
								.map((name) => `"${name.replace(/"/g, '""')}"`)
								.join(', ')}
                    </td>
                </tr>
                    <tr>
                        <td style="padding: 8px; border: 1px solid #ddd;">Products</td>
                        <td style="padding: 8px; border: 1px solid #ddd;">
                            <table style="width: 100%; border-collapse: collapse;">
                                <thead>
                                    <tr>
                                        <th style="padding: 8px; border: 1px solid #ddd;">Product Description</th>
                                        <th style="padding: 8px; border: 1px solid #ddd;">Quantity</th>
                                        <th style="padding: 8px; border: 1px solid #ddd;">Frequency</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${createQuoteRequest.products
										.map(
											(product) => `
                                        <tr>
                                            <td style="padding: 8px; border: 1px solid #ddd;">${product.productDescription}</td>
                                            <td style="padding: 8px; border: 1px solid #ddd;">${product.quantity}</td>
                                            <td style="padding: 8px; border: 1px solid #ddd;">${product.frequency}</td>
                                        </tr>`,
										)
										.join('')}
                                </tbody>
                                
                            </table>
                        </td>
                    </tr>
                </tbody>
            </table>`
}
