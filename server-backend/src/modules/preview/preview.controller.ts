import { Controller, Get, Param, Query, Req, Res, StreamableFile } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { PreviewService } from './preview.service';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('预览')
@ApiBearerAuth()
@Controller('preview')
export class PreviewController {
  constructor(private readonly previewService: PreviewService) {}

  @Get('image/:id')
  @ApiOperation({ summary: '图片预览' })
  async previewImage(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { stream, mimeType } = await this.previewService.getImageStream(userId, id);
    res.set({ 'Content-Type': mimeType, 'Cache-Control': 'public, max-age=3600' });
    return new StreamableFile(stream);
  }

  @Get('video/:id')
  @ApiOperation({ summary: '视频预览' })
  async previewVideo(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const range = req.headers.range
      ? { start: parseInt(req.headers.range.replace('bytes=', '').split('-')[0], 10) }
      : undefined;
    const { stream, mimeType, size } = await this.previewService.getVideoStream(userId, id, range);
    res.set({
      'Content-Type': mimeType,
      'Content-Length': size.toString(),
      'Accept-Ranges': 'bytes',
    });
    if (range) {
      res.status(206);
      res.set('Content-Range', `bytes ${range.start}-${Number(size) - 1}/${size}`);
    }
    return new StreamableFile(stream);
  }

  @Get('text/:id')
  @ApiOperation({ summary: '文本预览' })
  async previewText(@CurrentUser('id') userId: string, @Param('id') id: string) {
    const content = await this.previewService.getTextContent(userId, id);
    return { content, language: 'text' };
  }

  @Get('audio/:id')
  @ApiOperation({ summary: '音频预览' })
  async previewAudio(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const range = req.headers.range
      ? { start: parseInt(req.headers.range.replace('bytes=', '').split('-')[0], 10) }
      : undefined;
    const { stream, mimeType, size } = await this.previewService.getAudioStream(userId, id, range);
    res.set({ 'Content-Type': mimeType, 'Accept-Ranges': 'bytes' });
    if (range) { res.status(206); res.set('Content-Range', `bytes ${range.start}-${Number(size) - 1}/${size}`); }
    return new StreamableFile(stream);
  }

  @Get('document/:id')
  @ApiOperation({ summary: '文档预览' })
  async previewDocument(@CurrentUser('id') userId: string, @Param('id') id: string) {
    const html = await this.previewService.getDocumentHtml(userId, id);
    return { html };
  }
}
