import { StrictBuilder } from 'builder-pattern';

import { TagResponseDto } from '../../../tag/dtos/response/TagResponse.dto';
import { UserResponseDto } from '../../../user/dtos/response/User.dto';
import { Post } from '../../entities/post.entity';

export class PostResponseDto {
  id: Post['id'];
  createdAt: Post['createdAt'];
  updatedAt: Post['updatedAt'];
  title: Post['title'];
  subheader: Post['subheader'];
  image: Post['image'];
  publishedAt: Post['publishedAt'];
  downloadable: Post['downloadable'];
  upvotes: Post['upvotes'];
  seenCount: Post['seenCount'];
  type: Post['type'];
  content: Post['content'];
  user: UserResponseDto | null;
  tags: TagResponseDto[];
  status: Post['status'];

  static builder() {
    return StrictBuilder<PostResponseDto>();
  }
}
