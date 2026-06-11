import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
  StreamableFile,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { FilesService } from './files.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('文件管理')
@ApiBearerAuth()
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload/init')
  @ApiOperation({ summary: '初始化分片上传' })
  initUpload(
    @CurrentUser('id') userId: string,
    @Body() body: { fileName: string; mimeType: string; sizeBytes: number; parentId?: string },
  ) {
    return this.filesService.initUpload(
      userId,
      body.fileName,
      body.mimeType,
      body.sizeBytes,
      body.parentId,
    );
  }

  @Post('upload/chunk')
  @ApiOperation({ summary: '上传分片' })
  async uploadChunk(
    @CurrentUser('id') userId: string,
    @Req() req: Request,
    @Body() body: { fileId: string; chunkIndex: number },
  ) {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    // Parse the binary body as the chunk data
    // For multipart, we'd use FileInterceptor; for raw binary, parse manually
    const data = Buffer.concat(chunks);
    await this.filesService.uploadChunk(body.fileId, userId, body.chunkIndex, data);
    return { chunkIndex: body.chunkIndex, uploaded: true };
  }

  @Post('upload/complete')
  @ApiOperation({ summary: '完成上传（合并分片）' })
  completeUpload(@CurrentUser('id') userId: string, @Body() body: { fileId: string }) {
    return this.filesService.completeUpload(body.fileId, userId);
  }

  @Get()
  @ApiOperation({ summary: '文件列表' })
  @ApiQuery({ name: 'parentId', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'pageSize', required: false })
  @ApiQuery({ name: 'sortBy', required: false })
  @ApiQuery({ name: 'sortOrder', required: false })
  listFiles(
    @CurrentUser('id') userId: string,
    @Query('parentId') parentId?: string,
    @Query('search') search?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.filesService.listFiles({
      userId,
      parentId: parentId || null,
      search,
      page: page ? +page : 1,
      pageSize: pageSize ? +pageSize : 20,
      sortBy,
      sortOrder,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '文件详情' })
  getFile(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.filesService.getFile(id, userId);
  }

  @Get(':id/download')
  @ApiOperation({ summary: '下载文件' })
  async downloadFile(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const rangeHeader = req.headers.range;
    let range: { start: number; end?: number } | undefined;

    if (rangeHeader) {
      const parts = rangeHeader.replace('bytes=', '').split('-');
      range = { start: parseInt(parts[0], 10) };
      if (parts[1]) range.end = parseInt(parts[1], 10);
    }

    const { stream, file } = await this.filesService.downloadFile(id, userId, range);
    res.set({
      'Content-Type': file.mimeType,
      'Content-Disposition': `attachment; filename="${encodeURIComponent(file.originalName)}"`,
      'Content-Length': file.sizeBytes.toString(),
    });

    return new StreamableFile(stream);
  }

  @Patch(':id')
  @ApiOperation({ summary: '重命名文件' })
  renameFile(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() body: { name: string },
  ) {
    return this.filesService.renameFile(id, userId, body.name);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除文件（移入回收站）' })
  deleteFile(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.filesService.deleteFile(id, userId);
  }

  @Post('batch-delete')
  @ApiOperation({ summary: '批量删除' })
  batchDelete(@CurrentUser('id') userId: string, @Body() body: { fileIds: string[] }) {
    return this.filesService.batchDelete(body.fileIds, userId);
  }

  @Post(':id/move')
  @ApiOperation({ summary: '移动文件' })
  moveFile(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() body: { targetParentId: string | null },
  ) {
    return this.filesService.moveFile(id, userId, body.targetParentId);
  }
}
