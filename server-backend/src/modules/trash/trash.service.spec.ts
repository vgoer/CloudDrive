import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { TrashService } from './trash.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('TrashService', () => {
  let service: TrashService;
  let prisma: {
    file: { findMany: jest.Mock; findFirst: jest.Mock; count: jest.Mock; update: jest.Mock; delete: jest.Mock; deleteMany: jest.Mock };
    chunk: { deleteMany: jest.Mock };
  };
  let storage: { delete: jest.Mock };

  beforeEach(async () => {
    prisma = {
      file: {
        findMany: jest.fn().mockResolvedValue([]),
        findFirst: jest.fn(),
        count: jest.fn().mockResolvedValue(0),
        update: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
      },
      chunk: { deleteMany: jest.fn() },
    };

    storage = { delete: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TrashService,
        { provide: PrismaService, useValue: prisma },
        { provide: 'StorageAdapter', useValue: storage },
      ],
    }).compile();

    service = module.get<TrashService>(TrashService);
  });

  describe('list', () => {
    it('should return paginated deleted files', async () => {
      prisma.file.findMany = jest.fn().mockResolvedValue([
        { id: '1', name: 'deleted.txt', mimeType: 'text/plain', sizeBytes: 100n, storagePath: '/p', deletedAt: new Date(), updatedAt: new Date(), parentId: null },
      ]);
      prisma.file.count = jest.fn().mockResolvedValue(1);

      const result = await service.list('user-1');

      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(prisma.file.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: 'user-1', isDeleted: true } }),
      );
    });
  });

  describe('restore', () => {
    it('should restore file when no name conflict', async () => {
      prisma.file.findFirst = jest.fn()
        .mockResolvedValueOnce({ id: 'file-1', parentId: null, name: 'f.txt' }) // find file
        .mockResolvedValueOnce(null); // check conflict
      prisma.file.update = jest.fn();

      await service.restore('user-1', 'file-1');

      expect(prisma.file.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'file-1' }, data: { isDeleted: false, deletedAt: null } }),
      );
    });

    it('should throw ConflictException when path conflict', async () => {
      prisma.file.findFirst = jest.fn()
        .mockResolvedValueOnce({ id: 'file-1', parentId: null, name: 'f.txt' })
        .mockResolvedValueOnce({ id: 'conflict-file', name: 'f.txt' });

      await expect(service.restore('user-1', 'file-1')).rejects.toThrow(ConflictException);
    });

    it('should throw NotFoundException for non-existent file', async () => {
      prisma.file.findFirst = jest.fn().mockResolvedValue(null);

      await expect(service.restore('user-1', 'missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('permanentDelete', () => {
    it('should delete from storage and database', async () => {
      prisma.file.findFirst = jest.fn().mockResolvedValue({ id: 'file-1', name: 'f.txt', storagePath: '/p' });
      prisma.chunk.deleteMany = jest.fn();
      prisma.file.delete = jest.fn();

      await service.permanentDelete('user-1', 'file-1');

      expect(storage.delete).toHaveBeenCalledWith('/p');
      expect(prisma.chunk.deleteMany).toHaveBeenCalledWith({ where: { fileId: 'file-1' } });
      expect(prisma.file.delete).toHaveBeenCalledWith({ where: { id: 'file-1' } });
    });
  });

  describe('empty', () => {
    it('should delete all files in trash', async () => {
      prisma.file.findMany = jest.fn().mockResolvedValue([
        { id: '1', storagePath: '/p1' }, { id: '2', storagePath: '/p2' },
      ]);
      prisma.file.deleteMany = jest.fn();

      await service.empty('user-1');

      expect(storage.delete).toHaveBeenCalledTimes(2);
      expect(prisma.file.deleteMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: 'user-1', isDeleted: true } }),
      );
    });
  });
});
