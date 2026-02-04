import { Controller, Get, Param } from '@nestjs/common';
import 'multer';

import { AccessRoles } from '../auth/decorators/entity.decorator';

import { VideoService } from './video.service';

@Controller('video')
export class VideoController {
  constructor(private readonly videoService: VideoService) {}

  @Get('presigned-url/:id')
  @AccessRoles('mediator')
  async createPresignedUrl(@Param('id') id: string) {
    const fileId = await this.videoService.createPresignedUrlForProcessed(id);
    return fileId;
  }
}
