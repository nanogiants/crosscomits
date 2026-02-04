import { Injectable } from '@nestjs/common';

import { PostPageOptionsDto } from '../post/dtos/request/PostPageOptions.dto';
import { PostService } from '../post/post.service';
import { User } from '../user/entities/user.entity';

@Injectable()
export class ModerationService {
  constructor(private postService: PostService) {}

  async getAllPostsForModeration(user: User, pageOptionsDto: PostPageOptionsDto) {
    return this.postService.getAllPostsForModerationPaginated(user, pageOptionsDto);
  }

  async getPostForModeration(postId: string) {
    return this.postService.getPostForModeration(postId);
  }
}
