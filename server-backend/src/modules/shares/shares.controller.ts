import { Controller, Post, Get, Patch, Delete, Param, Body, Query, Res, StreamableFile, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { SharesService } from './shares.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { Inject } from '@nestjs/common';
import type { StorageAdapter } from '../../infrastructure/storage/storage-adapter.interface';

@ApiTags('分享')
@ApiBearerAuth()
@Controller('shares')
export class SharesController {
  constructor(
    private readonly sharesService: SharesService,
    private readonly prisma: PrismaService,
    @Inject('StorageAdapter') private readonly storage: StorageAdapter,
  ) {}

  @Post()
  @ApiOperation({ summary: '创建分享' })
  create(
    @CurrentUser('id') userId: string,
    @Body() body: { fileId: string; password?: string; expireAt?: string; maxAccesses?: number },
  ) {
    return this.sharesService.create(userId, body.fileId, body);
  }

  @Get()
  @ApiOperation({ summary: '我的分享列表' })
  listByUser(@CurrentUser('id') userId: string, @Query('page') page?: number) {
    return this.sharesService.listByUser(userId, page ? +page : 1);
  }

  @Public()
  @Get(':code')
  @ApiOperation({ summary: '获取分享信息（公开）' })
  getByCode(@Param('code') code: string, @Query('password') password?: string) {
    return this.sharesService.getByCode(code, password);
  }

  @Public()
  @Get(':code/download')
  @ApiOperation({ summary: '下载分享文件（公开）' })
  async downloadShared(
    @Param('code') code: string,
    @Query('password') password: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.sharesService.getByCode(code, password);
    if ('needPassword' in result && result.needPassword) {
      throw new ForbiddenException('需要提取码');
    }
    const file = (result as { file: { id: string; name: string; mimeType: string; storagePath: string; sizeBytes: number } }).file;
    const stream = await this.storage.download(file.storagePath);
    res.set({
      'Content-Type': file.mimeType || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(file.name)}"`,
      'Content-Length': String(file.sizeBytes),
    });
    return new StreamableFile(stream);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新分享设置' })
  update(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() body: { password?: string; expireAt?: string; maxAccesses?: number },
  ) {
    return this.sharesService.update(id, userId, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: '撤销分享' })
  revoke(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.sharesService.revoke(id, userId);
  }
}
