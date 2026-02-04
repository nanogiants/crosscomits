import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';

import { AdministrationModule } from '../administration/administration.module';
import { AuthModule } from '../auth/auth.module';
import { EntityGuard } from '../auth/guards/entity.guard';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CollectionModule } from '../collection/collection.module';
import { ConfigModule } from '../config/config.module';
import { DatabaseModule } from '../database/database.module';
import { H5PModule } from '../h5p';
import { HealthModule } from '../health/health.module';
import { HymnModule } from '../hymn/hymn.module';
import { ModerationModule } from '../moderation/moderation.module';
import { NotificationModule } from '../notification/notification.module';
import { PostModule } from '../post/post.module';
import { SeederModule } from '../seeder/seeder.module';
import { SentryModule } from '../sentry/sentry.module';
import { UserModule } from '../user/user.module';

import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    AuthModule,
    DatabaseModule,
    ConfigModule,
    SentryModule,
    UserModule,
    HealthModule,
    PostModule,
    CollectionModule,
    SeederModule,
    H5PModule,
    HymnModule,
    ModerationModule,
    NotificationModule,
    AdministrationModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: EntityGuard,
    },
  ],
})
export class AppModule {}
