import { Module } from '@nestjs/common';

import { PostModule } from '../post/post.module';

import { ModerationController } from './moderation.controller';
import { ModerationService } from './moderation.service';

@Module({
  imports: [PostModule],
  providers: [ModerationService],
  controllers: [ModerationController],
})
export class ModerationModule {}
