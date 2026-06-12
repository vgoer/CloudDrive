import { Controller, Get, Post, Delete, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TrashService } from './trash.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('回收站')
@ApiBearerAuth()
@Controller('trash')
export class TrashController {
  constructor(private readonly trashService: TrashService) {}

  @Get()
  @ApiOperation({ summary: '回收站列表' })
  list(@CurrentUser('id') userId: string, @Query('page') page?: number) {
    return this.trashService.list(userId, page ? +page : 1);
  }

  @Post(':id/restore')
  @ApiOperation({ summary: '恢复文件' })
  restore(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.trashService.restore(userId, id);
  }

  @Delete(':id/permanent')
  @ApiOperation({ summary: '永久删除' })
  permanentDelete(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.trashService.permanentDelete(userId, id);
  }

  @Delete('empty')
  @ApiOperation({ summary: '清空回收站' })
  empty(@CurrentUser('id') userId: string) {
    return this.trashService.empty(userId);
  }
}
