import { Controller, Get, Param, Query } from '@nestjs/common';

import { AccessRoles } from '../auth/decorators/entity.decorator';
import { RequestEntity } from '../auth/decorators/requestEntity.decorator';
import { PostPageOptionsDto } from '../post/dtos/request/PostPageOptions.dto';
import { PostTransformer } from '../post/post.transformer';
import { User } from '../user/entities/user.entity';

import { ModerationService } from './moderation.service';

@Controller('moderation')
export class ModerationController {
  constructor(
    private readonly moderationService: ModerationService,
    private postTransformer: PostTransformer,
  ) {}

  @Get()
  @AccessRoles('moderator')
  async getAllPostsForModeration(@Query() pageOptionsDto: PostPageOptionsDto, @RequestEntity() user: User) {
    return this.moderationService.getAllPostsForModeration(user, pageOptionsDto);
  }

  @Get(':id')
  @AccessRoles('moderator')
  async getPostForModeration(@Param('id') postId: string) {
    const post = await this.moderationService.getPostForModeration(postId);
    return this.postTransformer.transformPostEntityToPostReponseDto(post);
  }
}
