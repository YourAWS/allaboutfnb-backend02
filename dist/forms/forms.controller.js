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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormsController = void 0;
const common_1 = require("@nestjs/common");
const forms_service_1 = require("./forms.service");
const create_contact_us_dto_1 = require("./dto/create-contact-us.dto");
const create_add_listing_dto_1 = require("./dto/create-add-listing.dto");
let FormsController = class FormsController {
    constructor(formsService) {
        this.formsService = formsService;
    }
    async createContactUs(createContactUsDto) {
        return this.formsService.createContactUs(createContactUsDto);
    }
    async addListing(createAddListingDto) {
        return this.formsService.createAddListing(createAddListingDto);
    }
};
__decorate([
    (0, common_1.Post)('contact-us'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_contact_us_dto_1.CreateContactUsDto]),
    __metadata("design:returntype", Promise)
], FormsController.prototype, "createContactUs", null);
__decorate([
    (0, common_1.Post)('add-listing'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_add_listing_dto_1.CreateAddListingDto]),
    __metadata("design:returntype", Promise)
], FormsController.prototype, "addListing", null);
FormsController = __decorate([
    (0, common_1.Controller)('forms'),
    __metadata("design:paramtypes", [forms_service_1.FormsService])
], FormsController);
exports.FormsController = FormsController;
//# sourceMappingURL=forms.controller.js.map