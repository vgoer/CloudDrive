import { Injectable, Inject, ConflictException, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import type { StorageAdapter } from '../../infrastructure/storage/storage-adapter.interface';

@Injectable()
export class TrashService {
  private readonly logger = new Logger(TrashService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject('StorageAdapter') private readonly storage: StorageAdapter,
  ) {}

  async list(userId: string, page = 1, pageSize = 20) {
    const [items, total] = await Promise.all([
      this.prisma.file.findMany({
        where: { userId, isDeleted: true },
        orderBy: { deletedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true, name: true, mimeType: true, sizeBytes: true,
          storagePath: true, deletedAt: true, updatedAt: true, parentId: true,
        },
      }),
      this.prisma.file.count({ where: { userId, isDeleted: true } }),
    ]);
    return { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  async restore(userId: string, fileId: string) {
    const file = await this.prisma.file.findFirst({
      where: { id: fileId, userId, isDeleted: true },
    });
    if (!file) throw new NotFoundException('文件不存在');

    // Check path conflict
    const conflict = await this.prisma.file.findFirst({
      where: { userId, parentId: file.parentId, name: file.name, isDeleted: false },
    });
    if (conflict) throw new ConflictException('恢复路径存在同名文件');

    return this.prisma.file.update({
      where: { id: fileId },
      data: { isDeleted: false, deletedAt: null },
    });
  }

  async permanentDelete(userId: string, fileId: string) {
    const file = await this.prisma.file.findFirst({
      where: { id: fileId, userId, isDeleted: true },
    });
    if (!file) throw new NotFoundException('文件不存在');

    // Delete from storage
    try { await this.storage.delete(file.storagePath); } catch {}
    // Delete chunks
    await this.prisma.chunk.deleteMany({ where: { fileId } });
    // Delete DB record
    await this.prisma.file.delete({ where: { id: fileId } });
    this.logger.log(`Permanently deleted: ${file.name}`);
  }

  async empty(userId: string) {
    const files = await this.prisma.file.findMany({
      where: { userId, isDeleted: true },
      select: { id: true, storagePath: true },
    });

    // Delete chunk records first to avoid orphans
    const fileIds = files.map((f) => f.id);
    await this.prisma.chunk.deleteMany({ where: { fileId: { in: fileIds } } });
    // Then delete file records
    await this.prisma.file.deleteMany({ where: { userId, isDeleted: true } });
    // Clean up storage (best effort — log errors but don't fail)
    for (const f of files) {
      try { await this.storage.delete(f.storagePath); } catch (err) {
        this.logger.error(`Failed to delete storage: ${f.storagePath}`, err instanceof Error ? err.stack : undefined);
      }
    }
    this.logger.log(`Emptied trash for user ${userId}: ${files.length} files`);
  }

  async autoCleanup() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const files = await this.prisma.file.findMany({
      where: { isDeleted: true, deletedAt: { lt: thirtyDaysAgo } },
      select: { id: true, storagePath: true },
    });

    const fileIds = files.map((f) => f.id);
    // Delete chunks first, then files from DB
    await this.prisma.chunk.deleteMany({ where: { fileId: { in: fileIds } } });
    const result = await this.prisma.file.deleteMany({
      where: { isDeleted: true, deletedAt: { lt: thirtyDaysAgo } },
    });

    // Clean storage (best effort after DB cleanup)
    for (const f of files) {
      try { await this.storage.delete(f.storagePath); } catch (err) {
        this.logger.error(`Auto-cleanup: failed to delete ${f.storagePath}`);
      }
    }
    this.logger.log(`Auto-cleanup: deleted ${result.count} expired files`);
  }
}
