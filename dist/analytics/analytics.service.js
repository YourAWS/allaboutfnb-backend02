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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const contactClick_schema_1 = require("./schemas/contactClick.schema");
const supplierVisit_schema_1 = require("./schemas/supplierVisit.schema");
let AnalyticsService = class AnalyticsService {
    constructor(contactClickModel, supplierVisitModel) {
        this.contactClickModel = contactClickModel;
        this.supplierVisitModel = supplierVisitModel;
    }
    async recordContactClick(data) {
        if (data.supplier) {
            data.supplier = new mongoose_2.Types.ObjectId(data.supplier);
        }
        const newClick = new this.contactClickModel(data);
        return newClick.save();
    }
    async recordSupplierVisit(data) {
        if (data.supplier) {
            data.supplier = new mongoose_2.Types.ObjectId(data.supplier);
        }
        const newVisit = new this.supplierVisitModel(data);
        return newVisit.save();
    }
    async getTotalVisitors() {
        return this.supplierVisitModel.countDocuments();
    }
    async getUniqueVisitors() {
        return this.supplierVisitModel
            .distinct('fingerprintId')
            .then((res) => res.length);
    }
    async getTotalVisitorsPerSupplier(supplierId) {
        return this.supplierVisitModel.countDocuments({ supplier: supplierId });
    }
    async getUniqueVisitorsPerSupplier(supplierId) {
        return this.supplierVisitModel
            .distinct('fingerprintId', { supplier: supplierId })
            .then((res) => res.length);
    }
    async getTotalContactClicks(type) {
        return type
            ? this.contactClickModel.countDocuments({ type })
            : this.contactClickModel.countDocuments();
    }
    async getTotalContactClicksPerSupplier(supplierId, type) {
        return type
            ? this.contactClickModel.countDocuments({
                supplier: supplierId,
                type,
            })
            : this.contactClickModel.countDocuments({ supplier: supplierId });
    }
    async getVisitorsOverTime() {
        return this.supplierVisitModel.aggregate([
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: '$createdAt',
                        },
                    },
                    totalVisitors: { $sum: 1 },
                    uniqueVisitors: { $addToSet: '$fingerprintId' },
                },
            },
            {
                $project: {
                    _id: 1,
                    totalVisitors: 1,
                    uniqueVisitors: { $size: '$uniqueVisitors' },
                },
            },
            { $sort: { _id: 1 } },
        ]);
    }
    async getContactClicksOverTime() {
        return this.contactClickModel.aggregate([
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: '$createdAt',
                        },
                    },
                    emailClicks: {
                        $sum: { $cond: [{ $eq: ['$type', 'email'] }, 1, 0] },
                    },
                    whatsappClicks: {
                        $sum: { $cond: [{ $eq: ['$type', 'whatsapp'] }, 1, 0] },
                    },
                    callClicks: {
                        $sum: { $cond: [{ $eq: ['$type', 'call'] }, 1, 0] },
                    },
                },
            },
            { $sort: { _id: 1 } },
        ]);
    }
    async getVisitorsData(filter) {
        const matchStage = {};
        if (filter.supplierId && mongoose_2.Types.ObjectId.isValid(filter.supplierId)) {
            matchStage.supplier = new mongoose_2.Types.ObjectId(filter.supplierId);
        }
        return this.supplierVisitModel.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: '$visitedAt',
                        },
                    },
                    totalVisitors: { $sum: 1 },
                    uniqueVisitors: { $addToSet: '$fingerprintId' },
                },
            },
            {
                $project: {
                    _id: 1,
                    totalVisitors: 1,
                    uniqueVisitors: { $size: '$uniqueVisitors' },
                },
            },
            { $sort: { _id: 1 } },
        ]);
    }
    async getContactClicksData(filter) {
        const matchStage = {};
        if (filter.supplierId && mongoose_2.Types.ObjectId.isValid(filter.supplierId)) {
            matchStage.supplier = new mongoose_2.Types.ObjectId(filter.supplierId);
        }
        return this.contactClickModel.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: '$clickedAt',
                        },
                    },
                    emailClicks: {
                        $sum: { $cond: [{ $eq: ['$type', 'email'] }, 1, 0] },
                    },
                    whatsappClicks: {
                        $sum: { $cond: [{ $eq: ['$type', 'whatsapp'] }, 1, 0] },
                    },
                    callClicks: {
                        $sum: { $cond: [{ $eq: ['$type', 'phone'] }, 1, 0] },
                    },
                },
            },
            { $sort: { _id: 1 } },
        ]);
    }
};
AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(contactClick_schema_1.ContactClick.name)),
    __param(1, (0, mongoose_1.InjectModel)(supplierVisit_schema_1.SupplierVisit.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], AnalyticsService);
exports.AnalyticsService = AnalyticsService;
//# sourceMappingURL=analytics.service.js.map