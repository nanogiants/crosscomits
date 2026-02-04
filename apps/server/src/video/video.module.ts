import { Module } from '@nestjs/common';

import { S3Module } from '../aws/s3/s3.module';
import { ConfigModule } from '../config/config.module';

import { VideoController } from './video.controller';
import { VideoService } from './video.service';

@Module({
  imports: [ConfigModule, S3Module],
  providers: [VideoService],
  controllers: [VideoController],
  exports: [VideoService],
})
export class VideoModule {}
