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
exports.DealController = void 0;
const common_1 = require("@nestjs/common");
const deal_service_1 = require("./deal.service");
const role_decorator_1 = require("../auth/role.decorator");
const jwt_auth_guard_1 = require("../auth/strategies/jwt-auth.guard");
const role_guard_1 = require("../auth/role.guard");
const role_enum_1 = require("../auth/role.enum");
const create_deal_dto_1 = require("./dto/create-deal.dto");
const update_deal_dto_1 = require("./dto/update-deal.dto");
const get_user_decorator_1 = require("../auth/get-user.decorator");
const platform_express_1 = require("@nestjs/platform-express");
const redeem_details_dto_1 = require("./dto/redeem-details.dto");
let DealController = class DealController {
    constructor(dealService) {
        this.dealService = dealService;
    }
    async create(createDealDto, user) {
        return this.dealService.create(createDealDto, user);
    }
    async findAll() {
        return this.dealService.findAll();
    }
    async findOne(id) {
        return this.dealService.findOne(id);
    }
    async update(id, updateDealDto, user) {
        return this.dealService.update(id, updateDealDto, user);
    }
    async remove(id, user) {
        return this.dealService.remove(id, user);
    }
    async uploaddealImage(image, user, dealId) {
        return await this.dealService.uploadDealImage(image, user, dealId);
    }
    async deletedealImage(user, dealId) {
        return await this.dealService.deleteDealImage(user, dealId);
    }
    async redeemDeal(user, dealId, redeemDetails) {
        return await this.dealService.redeemDeal(user, dealId, redeemDetails);
    }
    async approveDeal(dealId) {
        return await this.dealService.approveDeal(dealId);
    }
};
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN, role_enum_1.ROLES.SUPPLIER]),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, get_user_decorator_1.GetUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_deal_dto_1.CreateDealDto, Object]),
    __metadata("design:returntype", Promise)
], DealController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DealController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DealController.prototype, "findOne", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN, role_enum_1.ROLES.SUPPLIER]),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, get_user_decorator_1.GetUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_deal_dto_1.UpdateDealDto, Object]),
    __metadata("design:returntype", Promise)
], DealController.prototype, "update", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN, role_enum_1.ROLES.SUPPLIER]),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, get_user_decorator_1.GetUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DealController.prototype, "remove", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN, role_enum_1.ROLES.SUPPLIER]),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    (0, common_1.Post)('dealImage/:dealId'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('image', 1, { limits: { fileSize: 6 * 1024 * 1024 } })),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, get_user_decorator_1.GetUser)()),
    __param(2, (0, common_1.Param)('dealId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array, Object, String]),
    __metadata("design:returntype", Promise)
], DealController.prototype, "uploaddealImage", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN, role_enum_1.ROLES.SUPPLIER]),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    (0, common_1.Delete)('dealImage/:dealId'),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __param(1, (0, common_1.Param)('dealId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DealController.prototype, "deletedealImage", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('redeem/:dealId'),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __param(1, (0, common_1.Param)('dealId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, redeem_details_dto_1.RedeemDetailsDto]),
    __metadata("design:returntype", Promise)
], DealController.prototype, "redeemDeal", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN]),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    (0, common_1.Post)('approveDeal/:dealId'),
    __param(0, (0, common_1.Param)('dealId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DealController.prototype, "approveDeal", null);
DealController = __decorate([
    (0, common_1.Controller)('deal'),
    __metadata("design:paramtypes", [deal_service_1.DealService])
], DealController);
exports.DealController = DealController;
//# sourceMappingURL=deal.controller.js.map