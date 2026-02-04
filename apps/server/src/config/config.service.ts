import { Injectable } from '@nestjs/common';
import * as dotenv from 'dotenv';
import { readFileSync } from 'fs';
import Joi from 'joi';
import { join } from 'path';

import { assetsDir } from '../directories';

export interface Config {
  NODE_ENV: string;
  FRONTEND_URL: string;
  PORT: string;
  S3_BUCKET_NAME: string;
  DATABASE_HOST: string;
  DATABASE_PORT: number;
  DATABASE_USER: string;
  DATABASE_PASSWORD: string;
  DATABASE: string;
  JWT_SECRET: string;

  H5P_CONTENT_S3_BUCKET: string;
  H5P_TEMPORARY_S3_BUCKET: string;

  // MongoDB Configuration
  H5P_MONGODB_URL: string;
  H5P_MONGODB_USER: string;
  H5P_MONGODB_PASSWORD: string;

  // Cache Configuration
  H5P_REDIS_HOST: string;
  H5P_REDIS_PORT: number;

  // SMTP Configuration
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_SECURE: boolean;
  SMTP_USER: string;
  SMTP_PASSWORD: string;
  SMTP_FROM_NAME: string;
  SMTP_FROM_EMAIL: string;
}

const validationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('production', 'staging', 'development', 'local', 'test').exist(),
  FRONTEND_URL: Joi.string().exist(),
  PORT: Joi.number().exist(),
  S3_BUCKET_NAME: Joi.string().exist(),
  DATABASE_HOST: Joi.string().exist(),
  DATABASE_PORT: Joi.number().exist(),
  DATABASE_USER: Joi.string().exist(),
  DATABASE_PASSWORD: Joi.string().exist(),
  DATABASE: Joi.string().exist(),
  JWT_SECRET: Joi.string().exist(),

  H5P_TEMPORARY_S3_BUCKET: Joi.string().exist(),
  H5P_CONTENT_S3_BUCKET: Joi.string().exist(),

  // MongoDB Configuration
  H5P_MONGODB_URL: Joi.string().exist(),
  H5P_MONGODB_USER: Joi.string().exist(),
  H5P_MONGODB_PASSWORD: Joi.string().exist(),

  // Cache Configuration
  H5P_REDIS_HOST: Joi.string().exist(),
  H5P_REDIS_PORT: Joi.number().exist(),

  // SMTP Configuration
  SMTP_HOST: Joi.string().exist(),
  SMTP_PORT: Joi.number().exist(),
  SMTP_SECURE: Joi.boolean().exist(),
  SMTP_USER: Joi.string().exist(),
  SMTP_PASSWORD: Joi.string().exist(),
  SMTP_FROM_NAME: Joi.string().exist(),
  SMTP_FROM_EMAIL: Joi.string().email().exist(),
});

@Injectable()
export class ConfigService {
  private envs: Config;
  constructor(file = '.env') {
    const parsed = dotenv.parse(readFileSync(join(assetsDir, file)));
    const result = validationSchema.validate(parsed);

    if (result.error) {
      throw new Error(`Config validation error: ${result.error.message}`);
    }

    this.envs = result.value;
  }

  get<T extends keyof Config>(key: T) {
    return this.envs[key];
  }
}
