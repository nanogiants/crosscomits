import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CollectionModule } from '../collection/collection.module';
import { PostModule } from '../post/post.module';
import { UserModule } from '../user/user.module';

import { SeederService } from './seeder.service';

@Module({
  imports: [UserModule, CollectionModule, PostModule],
  providers: [SeederService],

  exports: [SeederService],
})
export class SeederModule {}
