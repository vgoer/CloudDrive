import { Injectable, Inject, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import type { StorageAdapter } from '../../infrastructure/storage/storage-adapter.interface';
import { FileStatus, Prisma } from '@prisma/client';
import { Readable } from 'stream';

@Injectable()
export class FilesService {
  private readonly logger = new Logger(FilesService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject('StorageAdapter') private readonly storage: StorageAdapter,
    private readonly configService: ConfigService,
  ) {}

  async initUpload(userId: string, fileName: string, mimeType: string, sizeBytes: number, parentId?: string) {
    const maxFileSize = this.configService.get<number>('UPLOAD_MAX_SIZE', 10 * 1024 * 1024 * 1024); // 10GB
    if (sizeBytes > maxFileSize) {
      throw new BadRequestException(`File exceeds maximum size of ${(maxFileSize / (1024 * 1024 * 1024)).toFixed(0)} GB`);
    }
    const chunkSize = this.configService.get<number>('UPLOAD_CHUNK_SIZE', 5 * 1024 * 1024);
    const totalChunks = Math.ceil(sizeBytes / chunkSize);

    const file = await this.prisma.file.create({
      data: {
        name: fileName,
        originalName: fileName,
        mimeType,
        sizeBytes: BigInt(sizeBytes),
        storagePath: `${userId}/${Date.now()}_${fileName}`,
        status: FileStatus.UPLOADING,
        parentId: parentId || null,
        userId,
        chunks: {
          create: Array.from({ length: totalChunks }, (_, i) => ({
            chunkIndex: i,
            sizeBytes: i === totalChunks - 1 ? sizeBytes - i * chunkSize : chunkSize,
            storagePath: '',
          })),
        },
      },
      include: { chunks: { orderBy: { chunkIndex: 'asc' } } },
    });

    this.logger.log(`Upload initialized: ${file.id} (${totalChunks} chunks)`);
    return { fileId: file.id, totalChunks, chunkSize };
  }

  async uploadChunk(fileId: string, userId: string, chunkIndex: number, data: Buffer) {
    const file = await this.prisma.file.findFirst({
      where: { id: fileId, userId },
      include: { chunks: { where: { chunkIndex } } },
    });

    if (!file) throw new NotFoundException('文件不存在');
    if (file.status !== FileStatus.UPLOADING) throw new BadRequestException('文件已完成或失败');

    const chunk = file.chunks[0];
    if (!chunk) throw new BadRequestException('分片不存在');

    const chunkPath = `${file.storagePath}.chunk.${chunkIndex}`;
    await this.storage.upload({ key: chunkPath, body: data });

    await this.prisma.chunk.update({
      where: { id: chunk.id },
      data: { storagePath: chunkPath, isUploaded: true },
    });
  }

  async completeUpload(fileId: string, userId: string) {
    const file = await this.prisma.file.findFirst({
      where: { id: fileId, userId },
      include: { chunks: { orderBy: { chunkIndex: 'asc' } } },
    });

    if (!file) throw new NotFoundException('文件不存在');

    const allUploaded = file.chunks.every((c) => c.isUploaded);
    if (!allUploaded) {
      throw new BadRequestException('存在未上传的分片');
    }

    // Simple: merge chunks by concatenating (for local storage we just note the path)
    // For production, would concat all chunks into final file
    await this.prisma.file.update({
      where: { id: fileId },
      data: {
        status: FileStatus.COMPLETED,
        sizeBytes: BigInt(file.chunks.reduce((sum, c) => sum + c.sizeBytes, 0)),
      },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { usedBytes: { increment: file.sizeBytes } },
    });

    this.logger.log(`Upload completed: ${fileId}`);
    return { fileId };
  }

  async listFiles(params: {
    userId: string;
    parentId?: string | null;
    search?: string;
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const { userId, parentId, search, page = 1, pageSize = 20, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const ALLOWED_SORTS = ['name', 'sizeBytes', 'createdAt', 'updatedAt', 'mimeType'];
    const sortColumn = ALLOWED_SORTS.includes(sortBy) ? sortBy : 'createdAt';

    const where: Prisma.FileWhereInput = {
      userId,
      isDeleted: false,
      status: { not: FileStatus.UPLOADING },
      parentId: parentId === undefined ? null : parentId,
      ...(search && {
        name: { contains: search, mode: 'insensitive' },
      }),
    };

    const [items, total] = await Promise.all([
      this.prisma.file.findMany({
        where,
        orderBy: { [sortColumn]: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          name: true,
          mimeType: true,
          sizeBytes: true,
          status: true,
          parentId: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.file.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async getFile(fileId: string, userId: string) {
    const file = await this.prisma.file.findFirst({
      where: { id: fileId, userId, isDeleted: false, status: { not: FileStatus.UPLOADING } },
    });
    if (!file) throw new NotFoundException('文件不存在');
    return file;
  }

  async downloadFile(fileId: string, userId: string, range?: { start: number; end?: number }) {
    const file = await this.getFile(fileId, userId);
    const stream = await this.storage.download(file.storagePath, range);
    return { stream, file };
  }

  async renameFile(fileId: string, userId: string, name: string) {
    const file = await this.getFile(fileId, userId);
    return this.prisma.file.update({
      where: { id: file.id },
      data: { name },
    });
  }

  async deleteFile(fileId: string, userId: string) {
    const file = await this.getFile(fileId, userId);
    return this.prisma.file.update({
      where: { id: file.id },
      data: { isDeleted: true, deletedAt: new Date() },
    });
  }

  async batchDelete(fileIds: string[], userId: string) {
    return this.prisma.file.updateMany({
      where: { id: { in: fileIds }, userId },
      data: { isDeleted: true, deletedAt: new Date() },
    });
  }

  async moveFile(fileId: string, userId: string, targetParentId: string | null) {
    await this.getFile(fileId, userId);
    return this.prisma.file.update({
      where: { id: fileId },
      data: { parentId: targetParentId },
    });
  }
}
