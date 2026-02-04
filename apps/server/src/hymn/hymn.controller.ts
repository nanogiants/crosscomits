import { Controller, Delete, Param } from '@nestjs/common';

import { AccessRoles } from '../auth/decorators/entity.decorator';
import { RequestEntity } from '../auth/decorators/requestEntity.decorator';
import { PostService } from '../post/post.service';
import { User } from '../user/entities/user.entity';

@Controller('hymn')
export class HymnController {
  constructor(private readonly postService: PostService) {}

  @Delete(':id')
  @AccessRoles('mediator')
  async createPost(@Param('id') hymnId: string, @RequestEntity() mediator: User) {
    await this.postService.deleteAllHymnContentsByHymnContentId(mediator, hymnId);
  }
}
