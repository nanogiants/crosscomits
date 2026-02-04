import { Module } from '@nestjs/common';

import { S3Module } from '../aws/s3/s3.module';
import { ConfigModule } from '../config/config.module';

import { ImageController } from './image.controller';
import { ImageService } from './image.service';

@Module({
  imports: [ConfigModule, S3Module],
  providers: [ImageService],
  exports: [ImageService],
  controllers: [ImageController],
})
export class ImageModule {}
