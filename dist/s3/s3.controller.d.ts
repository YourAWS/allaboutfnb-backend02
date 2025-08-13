/// <reference types="multer" />
import { S3Service } from './s3.service';
export declare class S3Controller {
    private readonly s3Service;
    constructor(s3Service: S3Service);
    uploadImage(file: Express.Multer.File): Promise<{
        imageUrl: string;
    }>;
    getFiles(): Promise<{
        key: string | undefined;
        lastModified: Date | undefined;
        size: number | undefined;
        url: string;
    }[]>;
    deleteFile(key: string): Promise<import("@aws-sdk/client-s3").DeleteObjectCommandOutput>;
    deleteAllFiles(): Promise<void>;
}
