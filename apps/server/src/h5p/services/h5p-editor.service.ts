import * as AWS from '@aws-sdk/client-s3';
import { MongoLibraryStorage, MongoS3ContentStorage, S3TemporaryFileStorage } from '@lumieducation/h5p-mongos3';
import { H5PEditor } from '@lumieducation/h5p-server';
import CachedKeyValueStorage from '@lumieducation/h5p-server/build/src/implementation/cache/CachedKeyValueStorage';
import SvgSanitizer from '@lumieducation/h5p-svg-sanitizer';
import { Injectable, Logger } from '@nestjs/common';
import { Cache, caching } from 'cache-manager';
import redisStore from 'cache-manager-redis-store';
import { Db, MongoClient } from 'mongodb';
import path from 'path';

import { ConfigService } from '../../config/config.service';
import { assetsDir } from '../../directories';

import { H5PConfigService } from './h5p-config.service';
import { H5PCacheConnectionError, H5PMongoConnectionError, H5PS3ConnectionError } from './h5p-connection.errors';
import { H5PPermissionService } from './h5p-permission.service';
import { H5PUrlGeneratorService } from './h5p-url-generator.service';
@Injectable()
export class H5PEditorService {
  private readonly logger = new Logger(H5PEditorService.name);
  private editor: H5PEditor;
  private cache: Cache | undefined;
  private mongoClient: Db | undefined;

  constructor(
    private readonly configService: ConfigService,
    private readonly h5pConfigService: H5PConfigService,
    private readonly h5pUrlGeneratorService: H5PUrlGeneratorService,
    private readonly h5pPermissionService: H5PPermissionService,
  ) {}

  async initialize(): Promise<void> {
    const h5pConfig = this.h5pConfigService.getConfig();

    try {
      // Initialize cache if configured
      this.initializeCache();

      // Initialize storage clients
      const s3 = this.initializeS3();
      const mongo = await this.initializeMongo();

      // Create storage instances based on available configurations
      const { contentStorage, temporaryStorage, libraryStorage } = await this.createStorageInstances(mongo, s3);

      // Initialize the H5P editor
      this.editor = new H5PEditor(
        new CachedKeyValueStorage('kvcache', this.cache),
        h5pConfig,
        libraryStorage,
        contentStorage,
        temporaryStorage,
        this.translationCallback,
        this.h5pUrlGeneratorService.getGenerator(),
        {
          enableHubLocalization: true,
          enableLibraryNameLocalization: true,
          hooks: undefined,
          // @ts-expect-error its the correct type, but the lib is not typed correctly
          permissionSystem: this.h5pPermissionService,
          fileSanitizers: [new SvgSanitizer()],
          malwareScanners: [],
        },
        undefined, // optional user state storage
      );

      // Set renderer to return raw data
      this.editor.setRenderer(model => model);

      await temporaryStorage.setBucketLifecycleConfiguration(h5pConfig);
    } catch (error) {
      this.logger.error('Failed to initialize H5P storage', error);
      throw error;
    }
  }

  private initializeCache(): void {
    const redisHost = this.configService.get('H5P_REDIS_HOST'); // Should be the ElastiCache endpoint
    const redisPort = this.configService.get('H5P_REDIS_PORT');

    console.log(`Using AWS ElastiCache Redis at ${redisHost}:${redisPort}`);

    try {
      this.cache = caching({
        store: redisStore,
        host: redisHost,
        port: redisPort,
        db: 'h5p-redis-db',
        ttl: 60 * 60 * 24,
        tls: {},
      });
    } catch (error) {
      this.logger.warn('Failed to initialize Redis cache, falling back to no cache', error);
      throw new H5PCacheConnectionError('Failed to initialize Redis cache', error);
    }
  }

  private initializeS3() {
    try {
      if (this.configService.get('NODE_ENV') === 'local') {
        return new AWS.S3({
          endpoint: 'http://localhost:11001',
          forcePathStyle: true,
          defaultUserAgentProvider: undefined,
        });
      } else {
        return new AWS.S3({
          region: 'eu-central-1',
        });
      }
    } catch (error) {
      this.logger.error('Failed to initialize S3 client', error);
      throw new H5PS3ConnectionError('Failed to initialize S3 client', error);
    }
  }

  private async initializeMongo(): Promise<Db> {
    const mongoUrl = this.configService.get('H5P_MONGODB_URL');
    const user = this.configService.get('H5P_MONGODB_USER');
    const password = this.configService.get('H5P_MONGODB_PASSWORD');
    const certPath = path.join(assetsDir, 'global-bundle.pem');
    console.log({ certPath });
    const suffix = this.configService.get('NODE_ENV') === 'local' ? '' : `/?tls=true&tlsCAFile=${certPath}&retryWrites=false`;
    try {
      const url = `mongodb://${user}:${password}@${mongoUrl}:27017${suffix}`;
      console.log(`Connecting to MongoDB at ${url}`);
      const mongoClient = await MongoClient.connect(url);
      this.mongoClient = mongoClient.db('h5p');
      console.log('MongoDB connection established successfully');
      return this.mongoClient;
    } catch (error) {
      console.log(error.message);
      throw new H5PMongoConnectionError('Failed to connect to MongoDB', error);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async createStorageInstances(mongo: Db, s3: any) {
    const contentStorage = new MongoS3ContentStorage(s3, mongo.collection('h5p_content'), {
      s3Bucket: this.configService.get('H5P_CONTENT_S3_BUCKET'),
      maxKeyLength: 100,
    });

    const temporaryStorage = new S3TemporaryFileStorage(s3, {
      s3Bucket: this.configService.get('H5P_TEMPORARY_S3_BUCKET'),
      maxKeyLength: 100,
    });

    const libraryStorage = new MongoLibraryStorage(mongo.collection('h5p_libraries'));

    await libraryStorage.createIndexes();

    return { contentStorage, temporaryStorage, libraryStorage };
  }

  getEditor(): H5PEditor {
    if (!this.editor) {
      throw new Error('H5P Editor not initialized');
    }
    return this.editor;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private translationCallback = (key: string, language: string): string => {
    // Implement your translation logic here
    // For now, we'll return the key which will use the default English translations
    return key;
  };
}
