import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { FileStatus } from '@prisma/client';

@Injectable()
export class FoldersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, name: string, parentId?: string) {
    return this.prisma.file.create({
      data: {
        name,
        originalName: name,
        mimeType: 'folder',
        sizeBytes: 0,
        storagePath: '',
        status: FileStatus.COMPLETED,
        userId,
        parentId: parentId || null,
      },
    });
  }

  async getTree(userId: string) {
    const folders = await this.prisma.file.findMany({
      where: {
        userId,
        mimeType: 'folder',
        isDeleted: false,
      },
      select: {
        id: true,
        name: true,
        parentId: true,
        createdAt: true,
      },
      orderBy: { name: 'asc' },
    });

    return this.buildTree(folders, null);
  }

  async getChildren(userId: string, parentId: string | null) {
    return this.prisma.file.findMany({
      where: {
        userId,
        parentId,
        isDeleted: false,
        status: { not: FileStatus.UPLOADING },
      },
      select: {
        id: true,
        name: true,
        mimeType: true,
        sizeBytes: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: [{ mimeType: 'asc' }, { name: 'asc' }],
    });
  }

  async rename(userId: string, folderId: string, name: string) {
    const folder = await this.prisma.file.findFirst({
      where: { id: folderId, userId, mimeType: 'folder', isDeleted: false },
    });
    if (!folder) throw new NotFoundException('文件夹不存在');

    return this.prisma.file.update({
      where: { id: folderId },
      data: { name },
    });
  }

  async delete(userId: string, folderId: string) {
    const folder = await this.prisma.file.findFirst({
      where: { id: folderId, userId, mimeType: 'folder', isDeleted: false },
    });
    if (!folder) throw new NotFoundException('文件夹不存在');

    // Cascade soft-delete all children
    const childrenIds = await this.getAllChildrenIds(folderId);
    const allIds = [folderId, ...childrenIds];

    return this.prisma.file.updateMany({
      where: { id: { in: allIds } },
      data: { isDeleted: true, deletedAt: new Date() },
    });
  }

  private buildTree(
    items: { id: string; name: string; parentId: string | null; createdAt: Date }[],
    parentId: string | null,
  ): any[] {
    return items
      .filter((item) => item.parentId === parentId)
      .map((item) => ({
        ...item,
        children: this.buildTree(items, item.id),
      }));
  }

  private async getAllChildrenIds(parentId: string): Promise<string[]> {
    const children = await this.prisma.file.findMany({
      where: { parentId, isDeleted: false },
      select: { id: true },
    });

    const ids = children.map((c) => c.id);
    for (const child of children) {
      const grandChildren = await this.getAllChildrenIds(child.id);
      ids.push(...grandChildren);
    }

    return ids;
  }
}
