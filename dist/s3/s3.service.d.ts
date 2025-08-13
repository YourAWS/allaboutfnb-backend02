/// <reference types="node" />
/// <reference types="multer" />
import { ConfigService } from '@nestjs/config';
export declare class S3Service {
    private readonly configService;
    private readonly s3Client;
    private readonly bucketName;
    private readonly accessKey;
    private readonly secretKey;
    private readonly region;
    private readonly endpoint;
    private readonly publicUrl;
    constructor(configService: ConfigService);
    upload(fileName: string, file: Buffer, fileMimeType: string, key?: string): Promise<{
        imageUrl: string;
    }>;
    uploadImage(file: Express.Multer.File, initialKey?: string): Promise<string>;
    uploadImages(images: Express.Multer.File[], initialKey?: string): Promise<string[]>;
    deleteImages(keys: string[]): Promise<void>;
    deleteFile(key: string): Promise<import("@aws-sdk/client-s3").DeleteObjectCommandOutput>;
    archiveFile(key: string): Promise<{
        archived: boolean;
        newKey: string;
        error?: undefined;
    } | {
        archived: boolean;
        error: any;
        newKey?: undefined;
    }>;
    deleteFiles(keys: string[]): Promise<void>;
    deleteAllFiles(): Promise<void>;
    getImageExtensionFromMimeType(mimeType: string): Promise<any>;
    uploadBase64Image(value: string): Promise<string>;
    listAllFiles(): Promise<{
        key: string | undefined;
        lastModified: Date | undefined;
        size: number | undefined;
        url: string;
    }[]>;
}
