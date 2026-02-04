import { StrictBuilder } from 'builder-pattern';

import { PostResponseDto } from '../../../post/dtos/response/Post.dto';
import { UserResponseDto } from '../../../user/dtos/response/User.dto';
import { Collection } from '../../entities/collection.entity';

export class CollectionResponseDto {
  id: Collection['id'];
  createdAt: Collection['createdAt'];
  updatedAt: Collection['updatedAt'];
  title: Collection['title'];
  subheader: Collection['subheader'];
  image: Collection['image'];
  publishedAt: Collection['publishedAt'];
  downloadable: Collection['downloadable'];
  upvotes: Collection['upvotes'];
  seenCount: Collection['seenCount'];
  user: UserResponseDto;
  posts: PostResponseDto[];
  tags: string[];

  static builder() {
    return StrictBuilder<CollectionResponseDto>();
  }
}
