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
/// <reference types="mongoose/types/inferschematype" />
import { Model, Types } from 'mongoose';
import { Section, SectionDocument } from './schemas/section.schema';
import { CreateSectionDto, UpdateSectionDto } from './dto/section.dto';
import { UserType } from 'src/users/types/user';
import { ProductDocument } from './schemas/product.schema';
export declare class SectionService {
    private readonly sectionModel;
    private readonly productModel;
    constructor(sectionModel: Model<SectionDocument>, productModel: Model<ProductDocument>);
    create(createSectionDto: CreateSectionDto, user: UserType): Promise<import("mongoose").Document<unknown, any, Section> & Section & {
        _id: Types.ObjectId;
    } & Required<{
        _id: Types.ObjectId;
    }>>;
    findAll(): Promise<Section[]>;
    findById(id: string): Promise<Section | null>;
    update(id: string, updateSectionDto: UpdateSectionDto, user: UserType): Promise<any>;
    delete(id: string, user: UserType): Promise<{
        message: string;
    }>;
    findBySupplierId(supplierId: string): Promise<Section[]>;
}
