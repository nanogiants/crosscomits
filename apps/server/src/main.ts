import 'mysql2';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { DataSource } from 'typeorm';

import { SwaggerConfig, createSwaggerDocs, makeDatabaseMigration } from '@crosscom-its/shared-nest';

import { version } from '../package.json';

import { AppModule } from './app/app.module';
import { ConfigService } from './config/config.service';
import { SeederService } from './seeder/seeder.service';

const swaggerConfig: SwaggerConfig = {
  title: 'Crosscom ITS API',
  description: 'The API for the Crosscom ITS application',
  version: version,
  tags: [],
  path: 'docs',
};

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const dataSource = app.get(DataSource);
  await makeDatabaseMigration(dataSource);

  const configService = app.get(ConfigService);
  app.use(cookieParser());
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.enableCors({
    origin: configService.get('FRONTEND_URL'),
    credentials: true,
  });

  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  const port = configService.get('PORT');

  if (configService.get('NODE_ENV') !== 'production') {
    createSwaggerDocs(app, swaggerConfig);
    Logger.log(`🚀 Swagger is running on: http://localhost:${port}/${swaggerConfig.path}`);
  }

  const seederService = app.get(SeederService);
  await seederService.seed();

  await app.listen(port);
  Logger.log(`🚀 Application is running on: http://localhost:${port}`);
}

bootstrap();
