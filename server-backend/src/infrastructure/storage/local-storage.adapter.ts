import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StorageAdapter, UploadInput, UploadResult, FileStat, Range } from './storage-adapter.interface';
import * as fs from 'fs/promises';
import * as path from 'path';
import { createReadStream, existsSync } from 'fs';
import { Readable } from 'stream';

@Injectable()
export class LocalStorageAdapter implements StorageAdapter {
  private readonly logger = new Logger(LocalStorageAdapter.name);
  private readonly basePath: string;

  constructor(private readonly configService: ConfigService) {
    this.basePath = this.configService.get<string>('STORAGE_LOCAL_PATH', './storage-data');
  }

  async upload(input: UploadInput): Promise<UploadResult> {
    const fullPath = path.join(this.basePath, input.key);
    const dir = path.dirname(fullPath);

    await fs.mkdir(dir, { recursive: true });

    if (Buffer.isBuffer(input.body)) {
      await fs.writeFile(fullPath, input.body);
    } else {
      const chunks: Buffer[] = [];
      for await (const chunk of input.body) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      await fs.writeFile(fullPath, Buffer.concat(chunks));
    }

    this.logger.log(`File uploaded: ${input.key}`);
    return { path: input.key };
  }

  async download(filePath: string, range?: Range): Promise<Readable> {
    const fullPath = path.join(this.basePath, filePath);
    const options: { start?: number; end?: number } = {};

    if (range) {
      options.start = range.start;
      if (range.end) {
        options.end = range.end;
      }
    }

    return createReadStream(fullPath, options);
  }

  async delete(filePath: string): Promise<void> {
    const fullPath = path.join(this.basePath, filePath);
    try {
      await fs.unlink(fullPath);
      this.logger.log(`File deleted: ${filePath}`);
    } catch (error: any) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
  }

  async stat(filePath: string): Promise<FileStat> {
    const fullPath = path.join(this.basePath, filePath);
    const stats = await fs.stat(fullPath);
    return {
      size: stats.size,
      lastModified: stats.mtime,
    };
  }

  async exists(filePath: string): Promise<boolean> {
    const fullPath = path.join(this.basePath, filePath);
    return existsSync(fullPath);
  }
}
