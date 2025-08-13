import { AnalyticsService } from './analytics.service';
import { ContactClick } from './schemas/contactClick.schema';
import { SupplierVisit } from './schemas/supplierVisit.schema';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    recordContactClick(data: Partial<ContactClick>): Promise<ContactClick>;
    recordSupplierVisit(data: Partial<SupplierVisit>): Promise<SupplierVisit>;
    getTotalVisitors(): Promise<number>;
    getUniqueVisitors(): Promise<number>;
    getTotalVisitorsPerSupplier(supplierId: string): Promise<number>;
    getUniqueVisitorsPerSupplier(supplierId: string): Promise<number>;
    getTotalContactClicks(): Promise<number>;
    getTotalContactClicksPerSupplier(supplierId: string): Promise<number>;
    getTotalContactClicksPerSupplierByType(supplierId: string, type: string): Promise<number>;
    getVisitorsOverTime(supplierId?: string): Promise<any>;
    getContactClicksOverTime(supplierId?: string): Promise<any>;
}
