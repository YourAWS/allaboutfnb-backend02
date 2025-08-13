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
exports.QuoteRequestSchema = exports.QuoteRequest = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let QuoteRequest = class QuoteRequest {
};
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], QuoteRequest.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], QuoteRequest.prototype, "number", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], QuoteRequest.prototype, "email", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], QuoteRequest.prototype, "companyName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], QuoteRequest.prototype, "businessType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], QuoteRequest.prototype, "miscellaneousDetails", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [mongoose_2.Types.ObjectId], ref: 'Supplier', required: true }),
    __metadata("design:type", Array)
], QuoteRequest.prototype, "suppliers", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], QuoteRequest.prototype, "categoryName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], required: true }),
    __metadata("design:type", Array)
], QuoteRequest.prototype, "subcategoriesName", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                productDescription: { type: String, required: true },
                quantity: { type: String, required: true },
                frequency: { type: String, required: true },
            },
        ],
        required: true,
    }),
    __metadata("design:type", Array)
], QuoteRequest.prototype, "products", void 0);
QuoteRequest = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], QuoteRequest);
exports.QuoteRequest = QuoteRequest;
exports.QuoteRequestSchema = mongoose_1.SchemaFactory.createForClass(QuoteRequest);
//# sourceMappingURL=quoteRequest.schema.js.map