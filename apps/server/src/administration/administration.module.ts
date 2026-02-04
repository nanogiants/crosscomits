import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../user/entities/user.entity';
import { UserModule } from '../user/user.module';

import { AdministrationController } from './administration.controller';
import { AdministrationService } from './administration.service';

@Module({
  imports: [UserModule, TypeOrmModule.forFeature([User])],
  controllers: [AdministrationController],
  providers: [AdministrationService],
})
export class AdministrationModule {}
