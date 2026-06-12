import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { Readable } from 'stream';
import type { StorageAdapter, UploadInput, UploadResult, FileStat, Range } from './storage-adapter.interface';

@Injectable()
export class S3StorageAdapter implements StorageAdapter {
  private readonly logger = new Logger(S3StorageAdapter.name);
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor(private readonly configService: ConfigService) {
    this.client = new S3Client({
      endpoint: this.configService.get<string>('RUSTFS_ENDPOINT_URL'),
      region: this.configService.get<string>('RUSTFS_REGION', 'us-east-1'),
      credentials: {
        accessKeyId: this.configService.get<string>('RUSTFS_ACCESS_KEY_ID', ''),
        secretAccessKey: this.configService.get<string>('RUSTFS_SECRET_ACCESS_KEY', ''),
      },
      forcePathStyle: true,
    });

    this.bucket = this.configService.get<string>('RUSTFS_BUCKET', 'test');
    this.logger.log(`S3StorageAdapter initialized: endpoint=${this.configService.get('RUSTFS_ENDPOINT_URL')}, bucket=${this.bucket}`);
  }

  async upload(input: UploadInput): Promise<UploadResult> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: input.key,
      Body: input.body,
      ContentType: input.contentType || 'application/octet-stream',
    });

    const result = await this.client.send(command);
    this.logger.log(`File uploaded to S3: ${input.key}`);

    return {
      path: input.key,
      etag: result.ETag?.replace(/"/g, ''),
    };
  }

  async download(path: string, range?: Range): Promise<Readable> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: path,
      ...(range && {
        Range: range.end
          ? `bytes=${range.start}-${range.end}`
          : `bytes=${range.start}-`,
      }),
    });

    const result = await this.client.send(command);
    return result.Body as Readable;
  }

  async delete(path: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: path,
    });

    await this.client.send(command);
    this.logger.log(`File deleted from S3: ${path}`);
  }

  async stat(path: string): Promise<FileStat> {
    const command = new HeadObjectCommand({
      Bucket: this.bucket,
      Key: path,
    });

    const result = await this.client.send(command);

    return {
      size: result.ContentLength ?? 0,
      contentType: result.ContentType,
      lastModified: result.LastModified ?? new Date(),
    };
  }

  async exists(path: string): Promise<boolean> {
    try {
      await this.stat(path);
      return true;
    } catch {
      return false;
    }
  }
}
