import { Injectable } from '@nestjs/common';

import { S3Service } from '../aws/s3/s3.service';
import { PostTransformer } from '../post/post.transformer';
import { UserTransformer } from '../user/user.transformer';

import { CollectionResponseDto } from './dtos/response/Collection.dto';
import { Collection } from './entities/collection.entity';

@Injectable()
export class CollectionTransformer {
  constructor(
    private readonly s3Service: S3Service,
    private readonly userTransformer: UserTransformer,
    private readonly postTransformer: PostTransformer,
  ) {}

  async transformCollectionEntityToCollectionReponseDto(collection: Collection): Promise<CollectionResponseDto> {
    return CollectionResponseDto.builder() //
      .id(collection.id) //
      .createdAt(collection.createdAt) //
      .updatedAt(collection.updatedAt) //
      .title(collection.title) //
      .subheader(collection.subheader) //
      .image(await this.s3Service.createPresignedUrl(collection.image)) //
      .publishedAt(collection.publishedAt) //
      .downloadable(collection.downloadable) //
      .upvotes(collection.upvotes) //
      .seenCount(collection.seenCount) //
      .user(await this.userTransformer.transformUserEntityToUserReponseDto(collection.user)) //
      .posts(await Promise.all(collection.collectionPosts.map(cp => this.postTransformer.transformPostEntityToPostReponseDto(cp.post)))) //
      .tags([]) //
      .build();
  }
}
