import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { SharesService } from './shares.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('SharesService', () => {
  let service: SharesService;
  let prisma: {
    file: { findFirst: jest.Mock };
    share: { create: jest.Mock; findMany: jest.Mock; findUnique: jest.Mock; findFirst: jest.Mock; update: jest.Mock; count: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      file: { findFirst: jest.fn() },
      share: {
        create: jest.fn(),
        findMany: jest.fn().mockResolvedValue([]),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        count: jest.fn().mockResolvedValue(0),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SharesService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<SharesService>(SharesService);
  });

  describe('create', () => {
    it('should create share with 8-char code', async () => {
      prisma.file.findFirst = jest.fn().mockResolvedValue({ id: 'file-1', name: 'test.txt' });
      prisma.share.create = jest.fn().mockResolvedValue({ id: 'share-1', code: 'abcdef01' });

      const result = await service.create('user-1', 'file-1', { password: '1234' });

      expect(prisma.share.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            fileId: 'file-1',
            userId: 'user-1',
          }),
        }),
      );
      expect(result).toHaveProperty('code');
    });

    it('should throw NotFoundException for non-existent file', async () => {
      prisma.file.findFirst = jest.fn().mockResolvedValue(null);

      await expect(
        service.create('user-1', 'nonexistent', {}),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getByCode', () => {
    it('should return share info when valid', async () => {
      const mockShare = {
        id: 'share-1',
        code: 'abc12345',
        isRevoked: false,
        password: null,
        expireAt: null,
        maxAccesses: null,
        accessCount: 0,
        file: { id: 'file-1', name: 'test.txt', mimeType: 'text/plain', sizeBytes: 100n, storagePath: '/path' },
      };
      prisma.share.findUnique = jest.fn().mockResolvedValue(mockShare);
      prisma.share.update = jest.fn();

      const result = await service.getByCode('abc12345');

      expect(result).toEqual(expect.objectContaining({
        needPassword: false,
        shareId: 'share-1',
        file: expect.objectContaining({ name: 'test.txt' }),
      }));
    });

    it('should throw NotFoundException for revoked share', async () => {
      prisma.share.findUnique = jest.fn().mockResolvedValue({ isRevoked: true });

      await expect(service.getByCode('revoked')).rejects.toThrow(NotFoundException);
    });

    it('should require password when share has password', async () => {
      const bcrypt = require('bcrypt');
      const hash = await bcrypt.hash('1234', 10);
      prisma.share.findUnique = jest.fn().mockResolvedValue({
        id: 'share-1', code: 'abc', isRevoked: false, password: hash,
        expireAt: null, maxAccesses: null, accessCount: 0,
        file: { id: 'file-1', name: 'f.txt', mimeType: 'text/plain', sizeBytes: 100n, storagePath: '/p' },
      });

      const result = await service.getByCode('abc');
      expect(result).toEqual(expect.objectContaining({ needPassword: true }));
    });
  });

  describe('revoke', () => {
    it('should mark share as revoked', async () => {
      prisma.share.findFirst = jest.fn().mockResolvedValue({ id: 'share-1' });
      prisma.share.update = jest.fn();

      await service.revoke('share-1', 'user-1');

      expect(prisma.share.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 'share-1' }, data: { isRevoked: true } }),
      );
    });
  });
});
