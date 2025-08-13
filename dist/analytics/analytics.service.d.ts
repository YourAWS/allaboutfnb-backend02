import { Model } from 'mongoose';
import { ContactClick, ContactClickDocument } from './schemas/contactClick.schema';
import { SupplierVisit, SupplierVisitDocument } from './schemas/supplierVisit.schema';
export declare class AnalyticsService {
    private contactClickModel;
    private supplierVisitModel;
    constructor(contactClickModel: Model<ContactClickDocument>, supplierVisitModel: Model<SupplierVisitDocument>);
    recordContactClick(data: Partial<ContactClick>): Promise<ContactClick>;
    recordSupplierVisit(data: Partial<SupplierVisit>): Promise<SupplierVisit>;
    getTotalVisitors(): Promise<number>;
    getUniqueVisitors(): Promise<number>;
    getTotalVisitorsPerSupplier(supplierId: string): Promise<number>;
    getUniqueVisitorsPerSupplier(supplierId: string): Promise<number>;
    getTotalContactClicks(type?: string): Promise<number>;
    getTotalContactClicksPerSupplier(supplierId: string, type?: string): Promise<number>;
    getVisitorsOverTime(): Promise<any>;
    getContactClicksOverTime(): Promise<any>;
    getVisitorsData(filter: any): Promise<any>;
    getContactClicksData(filter: any): Promise<any>;
}
