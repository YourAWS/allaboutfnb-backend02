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
exports.AnalyticsController = void 0;
const common_1 = require("@nestjs/common");
const analytics_service_1 = require("./analytics.service");
let AnalyticsController = class AnalyticsController {
    constructor(analyticsService) {
        this.analyticsService = analyticsService;
    }
    async recordContactClick(data) {
        return this.analyticsService.recordContactClick(data);
    }
    async recordSupplierVisit(data) {
        return this.analyticsService.recordSupplierVisit(data);
    }
    async getTotalVisitors() {
        return this.analyticsService.getTotalVisitors();
    }
    async getUniqueVisitors() {
        return this.analyticsService.getUniqueVisitors();
    }
    async getTotalVisitorsPerSupplier(supplierId) {
        return this.analyticsService.getTotalVisitorsPerSupplier(supplierId);
    }
    async getUniqueVisitorsPerSupplier(supplierId) {
        return this.analyticsService.getUniqueVisitorsPerSupplier(supplierId);
    }
    async getTotalContactClicks() {
        return this.analyticsService.getTotalContactClicks();
    }
    async getTotalContactClicksPerSupplier(supplierId) {
        return this.analyticsService.getTotalContactClicksPerSupplier(supplierId);
    }
    async getTotalContactClicksPerSupplierByType(supplierId, type) {
        return this.analyticsService.getTotalContactClicksPerSupplier(supplierId, type);
    }
    async getVisitorsOverTime(supplierId) {
        const filter = supplierId ? { supplierId } : {};
        return this.analyticsService.getVisitorsData(filter);
    }
    async getContactClicksOverTime(supplierId) {
        const filter = supplierId ? { supplierId } : {};
        return this.analyticsService.getContactClicksData(filter);
    }
};
__decorate([
    (0, common_1.Post)('contact-click'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "recordContactClick", null);
__decorate([
    (0, common_1.Post)('supplier-visit'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "recordSupplierVisit", null);
__decorate([
    (0, common_1.Get)('total-visitors'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "getTotalVisitors", null);
__decorate([
    (0, common_1.Get)('unique-visitors'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "getUniqueVisitors", null);
__decorate([
    (0, common_1.Get)('total-visitors/:supplierId'),
    __param(0, (0, common_1.Param)('supplierId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "getTotalVisitorsPerSupplier", null);
__decorate([
    (0, common_1.Get)('unique-visitors/:supplierId'),
    __param(0, (0, common_1.Param)('supplierId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "getUniqueVisitorsPerSupplier", null);
__decorate([
    (0, common_1.Get)('total-contact-clicks'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "getTotalContactClicks", null);
__decorate([
    (0, common_1.Get)('total-contact-clicks/:supplierId'),
    __param(0, (0, common_1.Param)('supplierId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "getTotalContactClicksPerSupplier", null);
__decorate([
    (0, common_1.Get)('total-contact-clicks/:supplierId/:type'),
    __param(0, (0, common_1.Param)('supplierId')),
    __param(1, (0, common_1.Param)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "getTotalContactClicksPerSupplierByType", null);
__decorate([
    (0, common_1.Get)('/visitors-over-time'),
    __param(0, (0, common_1.Query)('supplierId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "getVisitorsOverTime", null);
__decorate([
    (0, common_1.Get)('/contact-clicks-over-time'),
    __param(0, (0, common_1.Query)('supplierId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "getContactClicksOverTime", null);
AnalyticsController = __decorate([
    (0, common_1.Controller)('analytics'),
    __metadata("design:paramtypes", [analytics_service_1.AnalyticsService])
], AnalyticsController);
exports.AnalyticsController = AnalyticsController;
//# sourceMappingURL=analytics.controller.js.map