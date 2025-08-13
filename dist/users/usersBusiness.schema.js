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
exports.userBusinessSchema = exports.UserBusiness = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const userBusiness_1 = require("./enum/userBusiness");
let UserBusiness = class UserBusiness {
};
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], UserBusiness.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], UserBusiness.prototype, "user", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", String)
], UserBusiness.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], UserBusiness.prototype, "location", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", String)
], UserBusiness.prototype, "website", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String] }),
    __metadata("design:type", Array)
], UserBusiness.prototype, "images", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean }),
    __metadata("design:type", Boolean)
], UserBusiness.prototype, "isHalal", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: Object.values(userBusiness_1.BUSINESS_TYPE),
    }),
    __metadata("design:type", String)
], UserBusiness.prototype, "businessType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], enum: Object.values(userBusiness_1.ASIAN_CUISINES) }),
    __metadata("design:type", Array)
], UserBusiness.prototype, "cuisineAsian", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [String],
        enum: Object.values(userBusiness_1.MIDDLE_EASTERN_MEDITERRANEAN_CUISINES),
    }),
    __metadata("design:type", Array)
], UserBusiness.prototype, "cuisineMiddleEasternMediterranean", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], enum: Object.values(userBusiness_1.WESTERN_CUISINES) }),
    __metadata("design:type", Array)
], UserBusiness.prototype, "cuisineWestern", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], enum: Object.values(userBusiness_1.OTHERS_CUISINES) }),
    __metadata("design:type", Array)
], UserBusiness.prototype, "cuisineOthers", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false }),
    __metadata("design:type", Boolean)
], UserBusiness.prototype, "isApproved", void 0);
UserBusiness = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], UserBusiness);
exports.UserBusiness = UserBusiness;
exports.userBusinessSchema = mongoose_1.SchemaFactory.createForClass(UserBusiness);
//# sourceMappingURL=usersBusiness.schema.js.map