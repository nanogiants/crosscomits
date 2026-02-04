import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { ConfigModule } from '../config/config.module';
import { ConfigService } from '../config/config.service';
import { PostModule } from '../post/post.module';
import { UserModule } from '../user/user.module';

import { H5PController } from './h5p.controller';
import { H5PAjaxMiddleware } from './middleware/h5p-ajax.middleware';
import { H5PContentTypeCacheMiddleware } from './middleware/h5p-content-type-cache.middleware';
import { H5PFileUploadMiddleware } from './middleware/h5p-file-upload.middleware';
import { H5PLibraryAdminMiddleware } from './middleware/h5p-library-admin.middleware';
import { H5PConfigService } from './services/h5p-config.service';
import { H5PEditorService } from './services/h5p-editor.service';
import { H5PPermissionService } from './services/h5p-permission.service';
import { H5PPlayerService } from './services/h5p-player.service';
import { H5PUrlGeneratorService } from './services/h5p-url-generator.service';

@Module({
  imports: [ConfigModule, AuthModule, PostModule, UserModule],
  controllers: [H5PController],
  providers: [
    {
      provide: H5PConfigService,
      useFactory: async (configService: ConfigService) => {
        const service = new H5PConfigService(configService);
        await service.initialize();
        return service;
      },
      inject: [ConfigService],
    },

    {
      provide: H5PEditorService,
      useFactory: async (
        configService: ConfigService,
        h5pConfigService: H5PConfigService,
        urlGeneratorService: H5PUrlGeneratorService,
        permissionService: H5PPermissionService,
      ) => {
        const service = new H5PEditorService(configService, h5pConfigService, urlGeneratorService, permissionService);
        await service.initialize();
        return service;
      },
      inject: [ConfigService, H5PConfigService, H5PUrlGeneratorService, H5PPermissionService],
    },
    H5PPermissionService,
    H5PPlayerService,
    H5PUrlGeneratorService,
  ],
  exports: [H5PEditorService, H5PPlayerService],
})
export class H5PModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(H5PFileUploadMiddleware)
      .forRoutes('h5p/*')
      .apply(H5PAjaxMiddleware)
      .forRoutes('h5p')
      .apply(H5PLibraryAdminMiddleware)
      .forRoutes('h5p/libraries')
      .apply(H5PContentTypeCacheMiddleware)
      .forRoutes('h5p/content-type-cache');
  }
}
