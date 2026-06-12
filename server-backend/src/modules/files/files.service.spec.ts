import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { FilesService } from './files.service';
import { FileStatus } from '@prisma/client';

describe('FilesService', () => {
  let service: FilesService;
  let prisma: { file: { findMany: jest.Mock; findFirst: jest.Mock; count: jest.Mock; create: jest.Mock; update: jest.Mock; updateMany: jest.Mock }; chunk: { update: jest.Mock }; user: { update: jest.Mock } };
  let storage: { upload: jest.Mock; download: jest.Mock; delete: jest.Mock; stat: jest.Mock; exists: jest.Mock };

  beforeEach(async () => {
    prisma = {
      file: {
        findMany: jest.fn().mockResolvedValue([]),
        findFirst: jest.fn(),
        count: jest.fn().mockResolvedValue(0),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      chunk: { update: jest.fn() },
      user: { update: jest.fn() },
    };

    storage = {
      upload: jest.fn(),
      download: jest.fn(),
      delete: jest.fn(),
      stat: jest.fn(),
      exists: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FilesService,
        { provide: PrismaService, useValue: prisma },
        { provide: 'StorageAdapter', useValue: storage },
        {
          provide: ConfigService,
          useValue: { get: jest.fn((key: string, def?: unknown) => def ?? 5242880) },
        },
      ],
    }).compile();

    service = module.get<FilesService>(FilesService);
  });

  describe('initUpload', () => {
    it('should create file with correct chunk count', async () => {
      prisma.file.create = jest.fn().mockResolvedValue({
        id: 'file-1',
        chunks: Array.from({ length: 4 }, (_, i) => ({ id: `chunk-${i}`, chunkIndex: i })),
      });

      const result = await service.initUpload('user-1', 'test.txt', 'text/plain', 20 * 1024 * 1024, undefined);

      expect(result.fileId).toBe('file-1');
      expect(result.totalChunks).toBe(4); // 20MB / 5MB
      expect(prisma.file.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: 'test.txt',
            status: FileStatus.UPLOADING,
            userId: 'user-1',
            parentId: null,
            chunks: { create: expect.arrayContaining([expect.objectContaining({ chunkIndex: 0 })]) },
          }),
        }),
      );
    });
  });

  describe('listFiles', () => {
    it('should return paginated file list', async () => {
      const mockFiles = [
        { id: '1', name: 'a.txt', mimeType: 'text/plain', sizeBytes: 100n, status: 'COMPLETED', parentId: null, createdAt: new Date(), updatedAt: new Date() },
        { id: '2', name: 'b.pdf', mimeType: 'application/pdf', sizeBytes: 200n, status: 'COMPLETED', parentId: null, createdAt: new Date(), updatedAt: new Date() },
      ];
      prisma.file.findMany = jest.fn().mockResolvedValue(mockFiles);
      prisma.file.count = jest.fn().mockResolvedValue(2);

      const result = await service.listFiles({ userId: 'user-1', page: 1, pageSize: 10 });

      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
      expect(result.totalPages).toBe(1);
    });

    it('should filter by parentId and search', async () => {
      prisma.file.findMany = jest.fn().mockResolvedValue([]);
      prisma.file.count = jest.fn().mockResolvedValue(0);

      await service.listFiles({ userId: 'user-1', parentId: 'folder-1', search: 'report' });

      expect(prisma.file.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'user-1',
            parentId: 'folder-1',
            name: { contains: 'report', mode: 'insensitive' },
          }),
        }),
      );
    });

    it('should default parentId to null when undefined', async () => {
      prisma.file.findMany = jest.fn().mockResolvedValue([]);
      prisma.file.count = jest.fn().mockResolvedValue(0);

      await service.listFiles({ userId: 'user-1' });

      expect(prisma.file.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ parentId: null }),
        }),
      );
    });
  });

  describe('deleteFile', () => {
    it('should soft-delete file', async () => {
      prisma.file.findFirst = jest.fn().mockResolvedValue({ id: 'file-1', name: 'test.txt' });
      prisma.file.update = jest.fn().mockResolvedValue({ id: 'file-1', isDeleted: true });

      await service.deleteFile('file-1', 'user-1');

      expect(prisma.file.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'file-1' },
          data: expect.objectContaining({ isDeleted: true }),
        }),
      );
    });
  });

  describe('moveFile', () => {
    it('should move file to new parent', async () => {
      prisma.file.findFirst = jest.fn().mockResolvedValue({ id: 'file-1' });
      prisma.file.update = jest.fn().mockResolvedValue({ id: 'file-1', parentId: 'folder-2' });

      await service.moveFile('file-1', 'user-1', 'folder-2');

      expect(prisma.file.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'file-1' }, data: { parentId: 'folder-2' } }),
      );
    });
  });
});
