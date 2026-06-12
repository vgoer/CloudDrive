import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SharesService {
  private readonly logger = new Logger(SharesService.name);

  constructor(private readonly prisma: PrismaService) {}

  private generateCode(): string {
    return crypto.randomBytes(8).toString('hex'); // 16 hex chars, ~4 billion squared entropy
  }

  async create(
    userId: string,
    fileId: string,
    options: { password?: string; expireAt?: string; maxAccesses?: number },
  ) {
    const file = await this.prisma.file.findFirst({
      where: { id: fileId, userId, isDeleted: false },
    });
    if (!file) throw new NotFoundException('文件不存在');

    const passwordHash = options.password
      ? await bcrypt.hash(options.password, 10)
      : null;

    return this.prisma.share.create({
      data: {
        code: this.generateCode(),
        fileId,
        userId,
        password: passwordHash,
        expireAt: options.expireAt ? new Date(options.expireAt) : null,
        maxAccesses: options.maxAccesses || null,
      },
    });
  }

  async listByUser(userId: string, page = 1, pageSize = 20) {
    const [items, total] = await Promise.all([
      this.prisma.share.findMany({
        where: { userId, isRevoked: false },
        include: { file: { select: { name: true, mimeType: true, sizeBytes: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.share.count({ where: { userId, isRevoked: false } }),
    ]);
    return { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  async getByCode(code: string, password?: string) {
    const share = await this.prisma.share.findUnique({
      where: { code },
      include: { file: { select: { id: true, name: true, mimeType: true, sizeBytes: true, storagePath: true } } },
    });

    if (!share || share.isRevoked) throw new NotFoundException('分享不存在或已失效');

    if (share.expireAt && new Date() > share.expireAt) {
      throw new ForbiddenException('分享链接已过期');
    }

    if (share.maxAccesses && share.accessCount >= share.maxAccesses) {
      throw new ForbiddenException('分享访问次数已达上限');
    }

    if (share.password) {
      if (!password) return { needPassword: true, file: { name: share.file.name, mimeType: share.file.mimeType, sizeBytes: Number(share.file.sizeBytes) } };
      const valid = await bcrypt.compare(password, share.password);
      if (!valid) throw new ForbiddenException('提取码错误');
    }

    // Atomic access count increment with maxAccesses check
    if (share.maxAccesses) {
      const updated = await this.prisma.share.updateMany({
        where: { id: share.id, accessCount: { lt: share.maxAccesses } },
        data: { accessCount: { increment: 1 } },
      });
      if (updated.count === 0) throw new ForbiddenException('分享访问次数已达上限');
    } else {
      await this.prisma.share.update({
        where: { id: share.id },
        data: { accessCount: { increment: 1 } },
      });
    }

    return {
      needPassword: false,
      shareId: share.id,
      code: share.code,
      file: {
        id: share.file.id,
        name: share.file.name,
        mimeType: share.file.mimeType,
        sizeBytes: Number(share.file.sizeBytes),
        storagePath: share.file.storagePath,
      },
    };
  }

  async update(shareId: string, userId: string, updates: { password?: string; expireAt?: string; maxAccesses?: number }) {
    const share = await this.prisma.share.findFirst({ where: { id: shareId, userId } });
    if (!share) throw new NotFoundException('分享不存在');

    const data: Record<string, unknown> = {};
    if (updates.password !== undefined) {
      data.password = updates.password ? await bcrypt.hash(updates.password, 10) : null;
    }
    if (updates.expireAt !== undefined) data.expireAt = new Date(updates.expireAt);
    if (updates.maxAccesses !== undefined) data.maxAccesses = updates.maxAccesses;

    return this.prisma.share.update({ where: { id: shareId }, data });
  }

  async revoke(shareId: string, userId: string) {
    const share = await this.prisma.share.findFirst({ where: { id: shareId, userId } });
    if (!share) throw new NotFoundException('分享不存在');
    return this.prisma.share.update({ where: { id: shareId }, data: { isRevoked: true } });
  }
}
