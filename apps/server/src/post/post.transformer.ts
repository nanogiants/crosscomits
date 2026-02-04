import { Injectable } from '@nestjs/common';

import { S3Service } from '../aws/s3/s3.service';
import { UserTransformer } from '../user/user.transformer';

import { PostResponseDto } from './dtos/response/Post.dto';
import { Post } from './entities/post.entity';
@Injectable()
export class PostTransformer {
  constructor(
    private readonly s3Service: S3Service,
    private readonly userTransformer: UserTransformer,
  ) {}

  async transformPostEntityToPostReponseDto(post: Post): Promise<PostResponseDto> {
    return PostResponseDto.builder() //
      .id(post.id) //
      .createdAt(post.createdAt) //
      .updatedAt(post.updatedAt) //
      .title(post.title) //
      .subheader(post.subheader) //
      .image(await this.s3Service.createPresignedUrl(post.image)) //
      .publishedAt(post.publishedAt) //
      .downloadable(post.downloadable) //
      .upvotes(post.upvotes) //
      .seenCount(post.seenCount) //
      .type(post.type) //
      .content(post.content) //
      .user(post.user ? await this.userTransformer.transformUserEntityToUserReponseDto(post.user) : null) //
      .tags(post.tags) //
      .status(post.status) //
      .build();
  }
}
