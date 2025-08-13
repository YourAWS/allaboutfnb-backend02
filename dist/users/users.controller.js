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
exports.UsersController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/strategies/jwt-auth.guard");
const createUsers_dto_1 = require("./DTO/createUsers.dto");
const users_service_1 = require("./users.service");
const role_decorator_1 = require("../auth/role.decorator");
const role_guard_1 = require("../auth/role.guard");
const role_enum_1 = require("../auth/role.enum");
const changePassword_dto_1 = require("./DTO/changePassword.dto");
const get_user_decorator_1 = require("../auth/get-user.decorator");
const resetPassword_dto_1 = require("./DTO/resetPassword.dto");
const forgotPassword_dto_1 = require("./DTO/forgotPassword.dto");
const createUserBusiness_dto_1 = require("./DTO/createUserBusiness.dto");
const platform_express_1 = require("@nestjs/platform-express");
const updateUserBusiness_dto_1 = require("./DTO/updateUserBusiness.dto");
let UsersController = class UsersController {
    constructor(UserService) {
        this.UserService = UserService;
    }
    async createUser(userData) {
        return await this.UserService.createUser(userData);
    }
    async createUserSuperAdmin(userData) {
        return await this.UserService.createUserSuperAdmin(userData);
    }
    async findOne(id) {
        return await this.UserService.findOne(id);
    }
    async findById(id) {
        return await this.UserService.findById(id);
    }
    async updateUser(email, updateData) {
        return await this.UserService.updateUser(email, updateData);
    }
    async findAll() {
        return await this.UserService.findAll();
    }
    async findPaginated(page, limit) {
        if (!page || !limit) {
            return {
                message: 'Page and limit are required',
                status: 400,
            };
        }
        const pageNumber = Number(page);
        const limitNumber = Number(limit);
        if (isNaN(pageNumber) ||
            isNaN(limitNumber) ||
            !Number.isInteger(pageNumber) ||
            !Number.isInteger(limitNumber)) {
            return {
                message: 'Invalid page or limit',
                status: 400,
            };
        }
        return await this.UserService.findPaginated(pageNumber, limitNumber);
    }
    async deleteBusinessById(id) {
        return await this.UserService.deleteBusinessById(id);
    }
    async deleteUser(email) {
        return await this.UserService.deleteUser(email);
    }
    async findByEmail(email) {
        return await this.UserService.findByEmail(email);
    }
    async approveUser(token, authorizationHeader) {
        return await this.UserService.approveUser(token, authorizationHeader);
    }
    async changePassword(changePasswordData, user) {
        return await this.UserService.changePassword(changePasswordData, user);
    }
    async forgotPassword(ForgotPasswordData) {
        return await this.UserService.forgotPassword(ForgotPasswordData);
    }
    async resetPassword(resetPasswordData) {
        return await this.UserService.resetPassword(resetPasswordData);
    }
    async createBusiness(businessData, user) {
        return await this.UserService.createBusiness(businessData, user);
    }
    async uploadBusinessImages(images, user) {
        return await this.UserService.uploadBusinessImages(images, user);
    }
    async deleteBusinessImages(user) {
        return await this.UserService.deleteBusinessImages(user);
    }
    async updateBusiness(businessData, user) {
        return await this.UserService.updateBusiness(businessData, user);
    }
    async getBusiness(user) {
        return await this.UserService.getBusiness(user);
    }
    async getAllBusiness() {
        return await this.UserService.getAllBusiness();
    }
    async attachSupplierToUser(supplierId, userId) {
        return await this.UserService.attachSupplierToUser(supplierId, userId);
    }
    async detachSupplierFromUser(supplierId, userId) {
        return await this.UserService.detachSupplierFromUser(supplierId, userId);
    }
    async approveBusinessById(id, approvalData) {
        return await this.UserService.approveBusinessById(id, approvalData.isApproved);
    }
};
__decorate([
    (0, common_1.Post)('/register'),
    (0, common_1.UsePipes)(common_1.ValidationPipe),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [createUsers_dto_1.createUserDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "createUser", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN]),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    (0, common_1.UsePipes)(common_1.ValidationPipe),
    (0, common_1.Post)('/createUserSuperAdmin'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [createUsers_dto_1.createUserDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "createUserSuperAdmin", null);
__decorate([
    (0, common_1.Get)('/get/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)('/id/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findById", null);
__decorate([
    (0, common_1.Put)('/update/:email'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('email')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateUser", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN]),
    (0, common_1.Get)('/all'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findAll", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN]),
    (0, common_1.Get)('/allPaginated'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findPaginated", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN]),
    (0, common_1.Delete)('business/:id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "deleteBusinessById", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN]),
    (0, common_1.Delete)(':email'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('email')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "deleteUser", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN]),
    (0, common_1.Get)('findByEmail'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Query)('email')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "findByEmail", null);
__decorate([
    (0, common_1.Post)('approveUser/:token'),
    __param(0, (0, common_1.Param)('token')),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "approveUser", null);
__decorate([
    (0, common_1.Post)('changePassword'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, get_user_decorator_1.GetUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [changePassword_dto_1.ChangePasswordDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "changePassword", null);
__decorate([
    (0, common_1.Post)('forgotPassword'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [forgotPassword_dto_1.ForgotPasswordDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "forgotPassword", null);
__decorate([
    (0, common_1.Post)('resetPassword'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [resetPassword_dto_1.ResetPasswordDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "resetPassword", null);
__decorate([
    (0, common_1.Post)('business'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, get_user_decorator_1.GetUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [createUserBusiness_dto_1.CreateUserBusinessDto, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "createBusiness", null);
__decorate([
    (0, common_1.Post)('businessImages'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('images', 2, {
        limits: { fileSize: 6 * 1024 * 1024 },
    })),
    __param(0, (0, common_1.UploadedFiles)()),
    __param(1, (0, get_user_decorator_1.GetUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Array, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "uploadBusinessImages", null);
__decorate([
    (0, common_1.Post)('businessImages/delete'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "deleteBusinessImages", null);
__decorate([
    (0, common_1.Put)('business'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, get_user_decorator_1.GetUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "updateBusiness", null);
__decorate([
    (0, common_1.Get)('business'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, get_user_decorator_1.GetUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getBusiness", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN]),
    (0, common_1.Get)('business/all'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "getAllBusiness", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN]),
    (0, common_1.Post)(`attachSupplier`),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    __param(0, (0, common_1.Body)('supplierId')),
    __param(1, (0, common_1.Body)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "attachSupplierToUser", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN]),
    (0, common_1.Post)(`detachSupplier`),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    __param(0, (0, common_1.Body)('supplierId')),
    __param(1, (0, common_1.Body)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "detachSupplierFromUser", null);
__decorate([
    (0, role_decorator_1.Roles)([role_enum_1.ROLES.SUPER_ADMIN]),
    (0, common_1.Put)('business/:id/approve'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, role_guard_1.RolesGuard),
    (0, role_decorator_1.Roles)(role_enum_1.ROLES.SUPER_ADMIN),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, updateUserBusiness_dto_1.UpdateBusinessApprovalDto]),
    __metadata("design:returntype", Promise)
], UsersController.prototype, "approveBusinessById", null);
UsersController = __decorate([
    (0, common_1.Controller)('user'),
    __metadata("design:paramtypes", [users_service_1.UsersService])
], UsersController);
exports.UsersController = UsersController;
//# sourceMappingURL=users.controller.js.map