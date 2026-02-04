import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { S3Module } from '../aws/s3/s3.module';
import { ImageModule } from '../image/image.module';
import { PostModule } from '../post/post.module';
import { UserModule } from '../user/user.module';
import { VideoModule } from '../video/video.module';

import { CollectionController } from './collection.controller';
import { CollectionService } from './collection.service';
import { CollectionTransformer } from './collection.transformer';
import { Collection } from './entities/collection.entity';
import { CollectionPost } from './entities/collectionPost.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Collection, CollectionPost]),
    VideoModule,
    ImageModule,
    PostModule,
    S3Module,
    forwardRef(() => UserModule),
  ],
  providers: [CollectionService, CollectionTransformer],
  controllers: [CollectionController],
  exports: [CollectionService, CollectionTransformer],
})
export class CollectionModule {}
