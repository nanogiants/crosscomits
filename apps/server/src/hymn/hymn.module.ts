import { Module } from '@nestjs/common';

import { PostModule } from '../post/post.module';

import { HymnController } from './hymn.controller';

@Module({
  imports: [PostModule],
  controllers: [HymnController],
})
export class HymnModule {}
