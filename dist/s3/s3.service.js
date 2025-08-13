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
Object.defineProperty(exports, "__esModule", { value: true });
exports.S3Service = void 0;
const common_1 = require("@nestjs/common");
const client_s3_1 = require("@aws-sdk/client-s3");
const config_1 = require("@nestjs/config");
const uuid_1 = require("uuid");
const cheerio = require("cheerio");
const kebabCase = require('lodash.kebabcase');
const parseDataUri = require('parse-data-uri');
let S3Service = class S3Service {
    constructor(configService) {
        this.configService = configService;
        this.bucketName =
            this.configService.get('SPACE_BUCKET_NAME') || '';
        this.accessKey =
            this.configService.get('SPACE_ACCESS_KEY') || '';
        this.secretKey =
            this.configService.get('SPACE_SECRET_KEY') || '';
        this.region = this.configService.get('SPACE_REGION') || '';
        this.endpoint = this.configService.get('SPACE_ENDPOINT') || '';
        this.publicUrl =
            this.configService.get('SPACE_PUBLIC_URL') || '';
        this.s3Client = new client_s3_1.S3Client({
            forcePathStyle: true,
            endpoint: this.endpoint,
            region: this.region,
            credentials: {
                accessKeyId: this.accessKey,
                secretAccessKey: this.secretKey,
            },
        });
    }
    async upload(fileName, file, fileMimeType, key) {
        const imageExtension = await this.getImageExtensionFromMimeType(fileMimeType);
        const randomID = await (0, uuid_1.v4)();
        const modifiedFileName = `${kebabCase(fileName)}-${randomID}.${imageExtension}`;
        const imageData = await this.s3Client.send(new client_s3_1.PutObjectCommand({
            Bucket: this.bucketName,
            Key: key ? `${key}.${imageExtension}` : modifiedFileName,
            Body: file,
            ContentType: fileMimeType,
            ACL: 'public-read',
        }));
        const responseCode = imageData.$metadata.httpStatusCode;
        if (responseCode !== 200) {
            throw new Error('Error uploading file to Digital Ocean Spaces');
        }
        const imageUrl = `${this.publicUrl}/${modifiedFileName}`;
        return {
            imageUrl,
        };
    }
    async uploadImage(file, initialKey) {
        const key = initialKey ? initialKey : 'image';
        const uploadResult = await this.upload(file.originalname, file.buffer, file.mimetype, key);
        const baseUrl = new URL(uploadResult.imageUrl).origin + '/';
        const extension = uploadResult.imageUrl.split('.').pop();
        const resultUrl = `${baseUrl}${key}.${extension}`;
        return resultUrl;
    }
    async uploadImages(images, initialKey) {
        let keys = [];
        const uploadPromises = images.map((file, index) => {
            const key = `${initialKey ? initialKey : 'image'}-${index + 1}`;
            keys.push(key);
            return this.upload(file.originalname, file.buffer, file.mimetype, key);
        });
        const uploadResults = await Promise.all(uploadPromises);
        const baseUrl = new URL(uploadResults[0].imageUrl).origin + '/';
        const resultUrls = keys.map((key, index) => {
            const extension = uploadResults[index].imageUrl.split('.').pop();
            return `${baseUrl}${key}.${extension}`;
        });
        return resultUrls;
    }
    async deleteImages(keys) {
        const deletePromises = keys.map((key) => {
            return this.s3Client.send(new client_s3_1.ListObjectsV2Command({
                Bucket: this.bucketName,
                Prefix: key,
            }));
        });
        const deleteResults = await Promise.all(deletePromises);
        const deleteObjectsPromises = deleteResults.map((data) => {
            if (!data.Contents) {
                return;
            }
            const objects = data.Contents.map((item) => ({
                Key: item.Key,
            }));
            return this.s3Client.send(new client_s3_1.DeleteObjectsCommand({
                Bucket: this.bucketName,
                Delete: {
                    Objects: objects,
                },
            }));
        });
        await Promise.all(deleteObjectsPromises);
    }
    async deleteFile(key) {
        const deleteResult = await this.s3Client.send(new client_s3_1.DeleteObjectCommand({
            Bucket: this.bucketName,
            Key: key,
        }));
        return deleteResult;
    }
    async archiveFile(key) {
        try {
            const archivedKey = `archived/${Date.now()}-${key}`;
            await this.s3Client.send(new client_s3_1.CopyObjectCommand({
                Bucket: this.bucketName,
                CopySource: `${this.bucketName}/${key}`,
                Key: archivedKey,
            }));
            await this.s3Client.send(new client_s3_1.DeleteObjectCommand({
                Bucket: this.bucketName,
                Key: key,
            }));
            return { archived: true, newKey: archivedKey };
        }
        catch (error) {
            console.error(`Error archiving file ${key}:`, error);
            return { archived: false, error };
        }
    }
    async deleteFiles(keys) {
        const objects = keys.map((key) => ({
            Key: key,
        }));
        const deleteResult = await this.s3Client.send(new client_s3_1.DeleteObjectsCommand({
            Bucket: this.bucketName,
            Delete: {
                Objects: objects,
            },
        }));
    }
    async deleteAllFiles() {
        try {
            const data = await this.s3Client.send(new client_s3_1.ListObjectsV2Command({
                Bucket: this.bucketName,
            }));
            if (!data.Contents) {
                return;
            }
            const objects = data.Contents.map((item) => ({
                Key: item.Key,
            }));
            await this.s3Client.send(new client_s3_1.DeleteObjectsCommand({
                Bucket: this.bucketName,
                Delete: {
                    Objects: objects,
                },
            }));
            console.log('All files deleted successfully');
        }
        catch (error) {
            console.error('Error deleting files:', error);
            throw new Error('Error deleting files');
        }
    }
    async getImageExtensionFromMimeType(mimeType) {
        const mimeTypeToExtension = {
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'image/gif': 'gif',
            'image/bmp': 'bmp',
            'image/webp': 'webp',
        };
        const normalizedMimeType = mimeType.toLowerCase();
        if (normalizedMimeType in mimeTypeToExtension) {
            return mimeTypeToExtension[normalizedMimeType];
        }
        return null;
    }
    async uploadBase64Image(value) {
        const $ = cheerio.load(value, null, false);
        const promises = [];
        $('img').each((index, element) => {
            const imgTag = $(element);
            const base64Src = imgTag.attr('src');
            if (!(base64Src === null || base64Src === void 0 ? void 0 : base64Src.startsWith('data:image')))
                return;
            if (base64Src) {
                const { mimeType, data } = parseDataUri(base64Src);
                const uploadImagePromise = this.upload(`${Date.now()}.png`, Buffer.from(data, 'base64'), mimeType)
                    .then((res) => {
                    imgTag.attr('src', res.imageUrl);
                    imgTag.attr('loading', 'lazy');
                })
                    .catch((err) => {
                    console.log(err);
                });
                promises.push(uploadImagePromise);
            }
        });
        await Promise.all(promises);
        return $.html();
    }
    async listAllFiles() {
        try {
            const data = await this.s3Client.send(new client_s3_1.ListObjectsV2Command({
                Bucket: this.bucketName,
            }));
            if (!data.Contents) {
                return [];
            }
            const files = data.Contents.map((item) => ({
                key: item.Key,
                lastModified: item.LastModified,
                size: item.Size,
                url: `${this.publicUrl}/${item.Key}`,
            }));
            return files;
        }
        catch (error) {
            console.error('Error listing files:', error);
            throw new Error('Error listing files');
        }
    }
};
S3Service = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], S3Service);
exports.S3Service = S3Service;
//# sourceMappingURL=s3.service.js.map