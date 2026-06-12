import { Injectable, NotFoundException, Inject, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import type { StorageAdapter } from '../../infrastructure/storage/storage-adapter.interface';
import { Readable } from 'stream';

@Injectable()
export class PreviewService {
  private readonly logger = new Logger(PreviewService.name);
  private readonly maxSize: number;

  constructor(
    private readonly prisma: PrismaService,
    @Inject('StorageAdapter') private readonly storage: StorageAdapter,
    configService: ConfigService,
  ) {
    this.maxSize = configService.get<number>('PREVIEW_MAX_FILE_SIZE', 50 * 1024 * 1024);
  }

  async getFile(userId: string, fileId: string) {
    const file = await this.prisma.file.findFirst({
      where: { id: fileId, userId, isDeleted: false },
    });
    if (!file) throw new NotFoundException('文件不存在');
    return file;
  }

  async getImageStream(userId: string, fileId: string, thumbnail?: boolean): Promise<{ stream: Readable; mimeType: string }> {
    const file = await this.getFile(userId, fileId);
    const stream = await this.storage.download(file.storagePath);
    return { stream, mimeType: file.mimeType };
  }

  async getVideoStream(userId: string, fileId: string, range?: { start: number; end?: number }) {
    const file = await this.getFile(userId, fileId);
    const stream = await this.storage.download(file.storagePath, range);
    return { stream, mimeType: file.mimeType, size: file.sizeBytes };
  }

  async getTextContent(userId: string, fileId: string): Promise<string> {
    const file = await this.getFile(userId, fileId);
    if (file.sizeBytes > this.maxSize) {
      throw new NotFoundException('文件过大，无法在线预览');
    }
    const stream = await this.storage.download(file.storagePath);
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks).toString('utf-8');
  }

  async getAudioStream(userId: string, fileId: string, range?: { start: number; end?: number }) {
    const file = await this.getFile(userId, fileId);
    const stream = await this.storage.download(file.storagePath, range);
    return { stream, mimeType: file.mimeType, size: file.sizeBytes };
  }

  async getDocumentHtml(userId: string, fileId: string): Promise<string> {
    const file = await this.getFile(userId, fileId);
    const text = await this.getTextContent(userId, fileId);
    const escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
    return `<html><body><pre>${escaped}</pre></body></html>`;
  }
}
