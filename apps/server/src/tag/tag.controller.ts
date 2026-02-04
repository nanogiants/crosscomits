import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';

import { AccessRoles } from '../auth/decorators/entity.decorator';
import { Public } from '../auth/decorators/publicroute';

import { CreateTagDto } from './dtos/request/CreateTag.dto';
import { TagResponseDto } from './dtos/response/TagResponse.dto';
import { TagService } from './tag.service';

@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Post()
  @AccessRoles('mediator')
  async create(@Body() createTagDto: CreateTagDto): Promise<TagResponseDto> {
    const tag = await this.tagService.create(createTagDto);
    return plainToInstance(TagResponseDto, tag);
  }

  @Get()
  @Public()
  async findAll(): Promise<TagResponseDto[]> {
    const tags = await this.tagService.findAll();
    return plainToInstance(TagResponseDto, tags);
  }

  @Get(':id')
  @AccessRoles('mediator')
  async findOne(@Param('id') id: string): Promise<TagResponseDto> {
    const tag = await this.tagService.findOne(id);
    return plainToInstance(TagResponseDto, tag);
  }

  @Delete(':id')
  @AccessRoles('mediator')
  remove(@Param('id') id: string): Promise<void> {
    return this.tagService.remove(id);
  }
}
