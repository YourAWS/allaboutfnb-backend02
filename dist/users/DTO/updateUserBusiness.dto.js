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
exports.UpdateBusinessApprovalDto = exports.UpdateUserBusinessDto = exports.CreateUserBusinessDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const userBusiness_1 = require("../enum/userBusiness");
class CreateUserBusinessDto {
    constructor() {
        this.isEnabled = true;
    }
}
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateUserBusinessDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateUserBusinessDto.prototype, "location", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateUserBusinessDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateUserBusinessDto.prototype, "website", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], CreateUserBusinessDto.prototype, "images", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === 'true')
            return true;
        if (value === 'false')
            return false;
        return value;
    }),
    __metadata("design:type", Boolean)
], CreateUserBusinessDto.prototype, "isHalal", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(userBusiness_1.BUSINESS_TYPE),
    __metadata("design:type", String)
], CreateUserBusinessDto.prototype, "businessType", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsEnum)(userBusiness_1.ASIAN_CUISINES, { each: true }),
    __metadata("design:type", Array)
], CreateUserBusinessDto.prototype, "cuisineAsian", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsEnum)(userBusiness_1.MIDDLE_EASTERN_MEDITERRANEAN_CUISINES, { each: true }),
    __metadata("design:type", Array)
], CreateUserBusinessDto.prototype, "cuisineMiddleEasternMediterranean", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsEnum)(userBusiness_1.WESTERN_CUISINES, { each: true }),
    __metadata("design:type", Array)
], CreateUserBusinessDto.prototype, "cuisineWestern", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsEnum)(userBusiness_1.OTHERS_CUISINES, { each: true }),
    __metadata("design:type", Array)
], CreateUserBusinessDto.prototype, "cuisineOthers", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Object)
], CreateUserBusinessDto.prototype, "isEnabled", void 0);
exports.CreateUserBusinessDto = CreateUserBusinessDto;
class UpdateUserBusinessDto extends CreateUserBusinessDto {
}
exports.UpdateUserBusinessDto = UpdateUserBusinessDto;
class UpdateBusinessApprovalDto {
}
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_transformer_1.Transform)(({ value }) => {
        if (value === 'true')
            return true;
        if (value === 'false')
            return false;
        return value;
    }),
    __metadata("design:type", Boolean)
], UpdateBusinessApprovalDto.prototype, "isApproved", void 0);
exports.UpdateBusinessApprovalDto = UpdateBusinessApprovalDto;
//# sourceMappingURL=updateUserBusiness.dto.js.map