import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { S3Module } from '../aws/s3/s3.module';
import { CollectionPost } from '../collection/entities/collectionPost.entity';
import { EmailModule } from '../email/email.module';
import { ImageModule } from '../image/image.module';
import { NotificationModule } from '../notification/notification.module';
import { TagModule } from '../tag/tag.module';
import { UserModule } from '../user/user.module';
import { VideoModule } from '../video/video.module';

import { Post } from './entities/post.entity';
import { PostController } from './post.controller';
import { PostService } from './post.service';
import { PostTransformer } from './post.transformer';

@Module({
  imports: [
    TypeOrmModule.forFeature([Post, CollectionPost]),
    VideoModule,
    ImageModule,
    S3Module,
    TagModule,
    EmailModule,
    forwardRef(() => UserModule),
    forwardRef(() => NotificationModule),
  ],
  providers: [PostService, PostTransformer],
  controllers: [PostController],
  exports: [PostService, PostTransformer],
})
export class PostModule {}
