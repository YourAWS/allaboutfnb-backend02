import { Injectable } from '@nestjs/common'
import {
	CopyObjectCommand,
	DeleteObjectCommand,
	DeleteObjectsCommand,
	ListObjectsV2Command,
	PutObjectCommand,
	S3Client,
} from '@aws-sdk/client-s3'
import { ConfigService } from '@nestjs/config'
import { v4 as uuidv4 } from 'uuid'
import * as cheerio from 'cheerio'
// eslint-disable-next-line @typescript-eslint/no-var-requires
const kebabCase = require('lodash.kebabcase')
// eslint-disable-next-line @typescript-eslint/no-var-requires
const parseDataUri = require('parse-data-uri')

@Injectable()
export class S3Service {
	private readonly s3Client: S3Client
	private readonly bucketName: string
	private readonly accessKey: string
	private readonly secretKey: string
	private readonly region: string
	private readonly endpoint: string
	private readonly publicUrl: string

	constructor(private readonly configService: ConfigService) {
		this.bucketName =
			this.configService.get<string>('SPACE_BUCKET_NAME') || ''
		this.accessKey =
			this.configService.get<string>('SPACE_ACCESS_KEY') || ''
		this.secretKey =
			this.configService.get<string>('SPACE_SECRET_KEY') || ''
		this.region = this.configService.get<string>('SPACE_REGION') || ''
		this.endpoint = this.configService.get<string>('SPACE_ENDPOINT') || ''
		this.publicUrl =
			this.configService.get<string>('SPACE_PUBLIC_URL') || ''

		this.s3Client = new S3Client({
			forcePathStyle: true,
			endpoint: this.endpoint,
			region: this.region,
			credentials: {
				accessKeyId: this.accessKey,
				secretAccessKey: this.secretKey,
			},
		})
	}

	async upload(
		fileName: string,
		file: Buffer,
		fileMimeType: string,
		key?: string,
	) {
		// get image extension from MIME type

		const imageExtension: string = await this.getImageExtensionFromMimeType(
			fileMimeType,
		)
		const randomID: any = await uuidv4()
		const modifiedFileName = `${kebabCase(
			fileName,
		)}-${randomID}.${imageExtension}`

		const imageData = await this.s3Client.send(
			new PutObjectCommand({
				Bucket: this.bucketName,
				Key: key ? `${key}.${imageExtension}` : modifiedFileName,
				Body: file,
				ContentType: fileMimeType,
				ACL: 'public-read',
			}),
		)

		const responseCode = imageData.$metadata.httpStatusCode

		if (responseCode !== 200) {
			throw new Error('Error uploading file to Digital Ocean Spaces')
		}

		const imageUrl = `${this.publicUrl}/${modifiedFileName}`

		return {
			imageUrl,
		}
	}

	async uploadImage(
		file: Express.Multer.File,
		initialKey?: string,
	): Promise<string> {
		const key = initialKey ? initialKey : 'image'
		const uploadResult = await this.upload(
			file.originalname,
			file.buffer,
			file.mimetype,
			key,
		)

		// Extract baseUrl from the imageUrl in uploadResult
		const baseUrl = new URL(uploadResult.imageUrl).origin + '/'
		const extension = uploadResult.imageUrl.split('.').pop()
		const resultUrl = `${baseUrl}${key}.${extension}`

		return resultUrl
	}

	async uploadImages(
		images: Express.Multer.File[],
		initialKey?: string,
	): Promise<string[]> {
		let keys: string[] = []
		const uploadPromises = images.map((file, index) => {
			const key = `${initialKey ? initialKey : 'image'}-${index + 1}`
			keys.push(key)
			return this.upload(
				file.originalname,
				file.buffer,
				file.mimetype,
				key,
			)
		})

		const uploadResults = await Promise.all(uploadPromises)

		// Extract baseUrl from the first imageUrl in uploadResults
		const baseUrl = new URL(uploadResults[0].imageUrl).origin + '/'

		const resultUrls = keys.map((key, index) => {
			const extension = uploadResults[index].imageUrl.split('.').pop()
			return `${baseUrl}${key}.${extension}`
		})

		return resultUrls
	}

	async deleteImages(keys: string[]) {
		const deletePromises = keys.map((key) => {
			return this.s3Client.send(
				new ListObjectsV2Command({
					Bucket: this.bucketName,
					Prefix: key,
				}),
			)
		})

		const deleteResults = await Promise.all(deletePromises)

		const deleteObjectsPromises = deleteResults.map((data) => {
			if (!data.Contents) {
				return
			}

			const objects = data.Contents.map((item) => ({
				Key: item.Key,
			}))

			return this.s3Client.send(
				new DeleteObjectsCommand({
					Bucket: this.bucketName,
					Delete: {
						Objects: objects,
					},
				}),
			)
		})

		await Promise.all(deleteObjectsPromises)
	}

	async deleteFile(key: string) {
		const deleteResult = await this.s3Client.send(
			new DeleteObjectCommand({
				Bucket: this.bucketName,
				Key: key,
			}),
		)
		return deleteResult
	}

	// This is another form of soft delete:
	async archiveFile(key: string) {
		try {
			// Create a new key with "archived/" prefix
			const archivedKey = `archived/${Date.now()}-${key}`

			// Copy the object to the new location
			await this.s3Client.send(
				new CopyObjectCommand({
					Bucket: this.bucketName,
					CopySource: `${this.bucketName}/${key}`,
					Key: archivedKey,
				}),
			)

			// Optionally delete the original after confirming copy worked
			// Or just leave it and have a cleaning job that runs later
			await this.s3Client.send(
				new DeleteObjectCommand({
					Bucket: this.bucketName,
					Key: key,
				}),
			)

			return { archived: true, newKey: archivedKey }
		} catch (error) {
			console.error(`Error archiving file ${key}:`, error)
			return { archived: false, error }
		}
	}

	async deleteFiles(keys: string[]) {
		// Create an array of objects with the key property

		const objects = keys.map((key) => ({
			Key: key,
		}))

		const deleteResult = await this.s3Client.send(
			new DeleteObjectsCommand({
				Bucket: this.bucketName,
				Delete: {
					Objects: objects,
				},
			}),
		)
	}

	async deleteAllFiles() {
		try {
			const data = await this.s3Client.send(
				new ListObjectsV2Command({
					Bucket: this.bucketName,
				}),
			)

			if (!data.Contents) {
				return
			}

			const objects = data.Contents.map((item) => ({
				Key: item.Key,
			}))

			await this.s3Client.send(
				new DeleteObjectsCommand({
					Bucket: this.bucketName,
					Delete: {
						Objects: objects,
					},
				}),
			)

			console.log('All files deleted successfully')
		} catch (error) {
			console.error('Error deleting files:', error)
			throw new Error('Error deleting files')
		}
	}

	async getImageExtensionFromMimeType(mimeType: string) {
		const mimeTypeToExtension: any = {
			'image/jpeg': 'jpg',
			'image/png': 'png',
			'image/gif': 'gif',
			'image/bmp': 'bmp',
			'image/webp': 'webp',
		}

		const normalizedMimeType = mimeType.toLowerCase()

		if (normalizedMimeType in mimeTypeToExtension) {
			return mimeTypeToExtension[normalizedMimeType]
		}

		return null
	}

	async uploadBase64Image(value: string): Promise<string> {
		const $ = cheerio.load(value, null, false)

		const promises: any[] = []

		$('img').each((index, element) => {
			const imgTag = $(element)
			const base64Src = imgTag.attr('src')

			if (!base64Src?.startsWith('data:image')) return

			if (base64Src) {
				const { mimeType, data } = parseDataUri(base64Src)

				const uploadImagePromise = this.upload(
					`${Date.now()}.png`,
					Buffer.from(data, 'base64'),
					mimeType,
				)
					.then((res) => {
						imgTag.attr('src', res.imageUrl)
						imgTag.attr('loading', 'lazy')
					})
					.catch((err) => {
						console.log(err)
					})

				promises.push(uploadImagePromise)
			}
		})

		await Promise.all(promises)

		return $.html()
	}

	async listAllFiles() {
		try {
			const data = await this.s3Client.send(
				new ListObjectsV2Command({
					Bucket: this.bucketName,
				}),
			)

			if (!data.Contents) {
				return []
			}

			const files = data.Contents.map((item) => ({
				key: item.Key,
				lastModified: item.LastModified,
				size: item.Size,
				url: `${this.publicUrl}/${item.Key}`,
			}))

			return files
		} catch (error) {
			console.error('Error listing files:', error)
			throw new Error('Error listing files')
		}
	}
}
