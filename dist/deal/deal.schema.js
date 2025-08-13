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
exports.DealSchema = exports.Deal = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Deal = class Deal {
};
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], Deal.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], Deal.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], Deal.prototype, "image", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Supplier', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Deal.prototype, "supplier", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, required: false }),
    __metadata("design:type", Boolean)
], Deal.prototype, "isApproved", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                email: { type: String, required: true },
                phone: { type: String, required: true },
                redeemedUser: {
                    type: mongoose_2.Types.ObjectId,
                    ref: 'User',
                    required: true,
                },
            },
        ],
        required: false,
    }),
    __metadata("design:type", Array)
], Deal.prototype, "redeemDetails", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, required: false }),
    __metadata("design:type", Boolean)
], Deal.prototype, "isFeatured", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], required: false }),
    __metadata("design:type", Array)
], Deal.prototype, "deletedImages", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false }),
    __metadata("design:type", Boolean)
], Deal.prototype, "isDraft", void 0);
Deal = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Deal);
exports.Deal = Deal;
exports.DealSchema = mongoose_1.SchemaFactory.createForClass(Deal);
//# sourceMappingURL=deal.schema.js.map