import { Controller, Post, Get, Patch, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FoldersService } from './folders.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('文件夹')
@ApiBearerAuth()
@Controller('folders')
export class FoldersController {
  constructor(private readonly foldersService: FoldersService) {}

  @Post()
  @ApiOperation({ summary: '创建文件夹' })
  create(
    @CurrentUser('id') userId: string,
    @Body() body: { name: string; parentId?: string },
  ) {
    return this.foldersService.create(userId, body.name, body.parentId);
  }

  @Get()
  @ApiOperation({ summary: '获取完整目录树' })
  getTree(@CurrentUser('id') userId: string) {
    return this.foldersService.getTree(userId);
  }

  @Get(':id/children')
  @ApiOperation({ summary: '获取子节点（懒加载）' })
  getChildren(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.foldersService.getChildren(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '重命名文件夹' })
  rename(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() body: { name: string },
  ) {
    return this.foldersService.rename(userId, id, body.name);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除文件夹（级联删除）' })
  delete(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.foldersService.delete(userId, id);
  }
}
