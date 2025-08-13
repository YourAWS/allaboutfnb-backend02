/// <reference types="mongoose/types/aggregate" />
/// <reference types="mongoose/types/callback" />
/// <reference types="mongoose/types/collection" />
/// <reference types="mongoose/types/connection" />
/// <reference types="mongoose/types/cursor" />
/// <reference types="mongoose/types/document" />
/// <reference types="mongoose/types/error" />
/// <reference types="mongoose/types/expressions" />
/// <reference types="mongoose/types/helpers" />
/// <reference types="mongoose/types/middlewares" />
/// <reference types="mongoose/types/indexes" />
/// <reference types="mongoose/types/models" />
/// <reference types="mongoose/types/mongooseoptions" />
/// <reference types="mongoose/types/pipelinestage" />
/// <reference types="mongoose/types/populate" />
/// <reference types="mongoose/types/query" />
/// <reference types="mongoose/types/schemaoptions" />
/// <reference types="mongoose/types/schematypes" />
/// <reference types="mongoose/types/session" />
/// <reference types="mongoose/types/types" />
/// <reference types="mongoose/types/utility" />
/// <reference types="mongoose/types/validation" />
/// <reference types="mongoose/types/virtuals" />
/// <reference types="mongoose" />
/// <reference types="mongoose/types/inferschematype" />
import { SectionService } from './section.service';
import { CreateSectionDto, UpdateSectionDto } from './dto/section.dto';
import { UserType } from 'src/users/types/user';
export declare class SectionController {
    private readonly sectionService;
    constructor(sectionService: SectionService);
    createSection(createSectionDto: CreateSectionDto, user: UserType): Promise<import("mongoose").Document<unknown, any, import("./schemas/section.schema").Section> & import("./schemas/section.schema").Section & {
        _id: import("mongoose").Types.ObjectId;
    } & Required<{
        _id: import("mongoose").Types.ObjectId;
    }>>;
    getAllSections(): Promise<import("./schemas/section.schema").Section[]>;
    getSectionById(id: string): Promise<import("./schemas/section.schema").Section | null>;
    updateSection(id: string, updateSectionDto: UpdateSectionDto, user: UserType): Promise<any>;
    deleteSection(id: string, user: UserType): Promise<{
        message: string;
    }>;
    getSectionsBySupplier(supplierId: string): Promise<import("./schemas/section.schema").Section[]>;
}
