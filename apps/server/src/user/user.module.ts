import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { S3Module } from '../aws/s3/s3.module';
import { CollectionModule } from '../collection/collection.module';
import { ConfigModule } from '../config/config.module';
import { ImageModule } from '../image/image.module';
import { PostModule } from '../post/post.module';

import { User } from './entities/user.entity';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserTransformer } from './user.transformer';

@Module({
  imports: [TypeOrmModule.forFeature([User]), ImageModule, CollectionModule, PostModule, ConfigModule, S3Module],
  providers: [UserService, UserTransformer],
  controllers: [UserController],
  exports: [UserService, UserTransformer],
})
export class UserModule {}
