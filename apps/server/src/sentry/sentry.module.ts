import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ExtraErrorData, RewriteFrames } from '@sentry/integrations';
import * as Sentry from '@sentry/node';

import { version } from '../../package.json';
import { ConfigModule } from '../config/config.module';
import { ConfigService } from '../config/config.service';

import { SentryInterceptor } from './sentry.interceptor';
import { SentryService } from './sentry.service';
@Module({
  imports: [ConfigModule],
  providers: [
    SentryService,
    {
      provide: APP_INTERCEPTOR,
      useClass: SentryInterceptor,
    },
  ],
  exports: [SentryService],
})
export class SentryModule {
  constructor(configService: ConfigService) {
    Sentry.init({
      dsn: 'https://452f2315391d3ec91ae3be1554184893@o4505307184693248.ingest.sentry.io/4505839542403072',
      tracesSampleRate: 0.5,
      environment: configService.get('NODE_ENV'),
      release: version,
      dist: configService.get('NODE_ENV'),
      integrations: [
        new ExtraErrorData({ depth: 10 }),
        new RewriteFrames({
          iteratee: frame => {
            if (!frame.filename) return frame;
            frame.filename = 'app://' + frame.filename;
            return frame;
          },
        }),
      ],
      enabled: configService.get('NODE_ENV') !== 'local',
    });
  }
}
