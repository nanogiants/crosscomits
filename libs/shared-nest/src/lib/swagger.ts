import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export interface SwaggerConfig {
  title: string;
  description: string;
  version: string;
  tags: string[];
  path: string;
}

/**
 * Creates an OpenAPI document for an application, via swagger.
 * @param app the nestjs application
 * @returns the OpenAPI document
 */
export const createSwaggerDocs = (app: INestApplication, config: SwaggerConfig) => {
  const builder = new DocumentBuilder()
    .setTitle(config.title)
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'authorization')
    .setDescription(config.description)
    .setVersion(config.version);
  for (const tag of config.tags) {
    builder.addTag(tag);
  }
  const options = builder.build();

  const document = SwaggerModule.createDocument(app, options, {
    ignoreGlobalPrefix: true,
  });
  SwaggerModule.setup('docs', app, document);
};
