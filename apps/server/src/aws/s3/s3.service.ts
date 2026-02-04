import {
  S3Client,
  ListObjectsV2Command,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';

import { ConfigService } from '../../config/config.service';

@Injectable()
export class S3Service {
  s3: S3Client;

  constructor(private readonly configService: ConfigService) {
    if (configService.get('NODE_ENV') === 'local') {
      this.s3 = new S3Client({
        endpoint: 'http://localhost:11001',
        forcePathStyle: true,
        defaultUserAgentProvider: undefined,
      });
    } else {
      this.s3 = new S3Client({
        region: 'eu-central-1',
      });
    }
  }

  async getAllObjects() {
    const command = new ListObjectsV2Command({ Bucket: this.configService.get('S3_BUCKET_NAME') });
    return this.s3.send(command);
  }

  async getAllObjectsInDirectory(directory: string) {
    const command = new ListObjectsV2Command({
      Bucket: this.configService.get('S3_BUCKET_NAME'),
      Prefix: directory,
    });
    return this.s3.send(command);
  }

  async deleteDirectory(directory: string) {
    const objects = await this.getAllObjectsInDirectory(directory);
    if (objects.Contents === undefined) {
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const deleteObjects = objects.Contents.map(object => ({ Key: object.Key! }));
    const command = new DeleteObjectsCommand({
      Bucket: this.configService.get('S3_BUCKET_NAME'),
      Delete: {
        Objects: deleteObjects,
      },
    });
    return this.s3.send(command);
  }

  async deleteFile(options: { name: string }) {
    const input = {
      Bucket: this.configService.get('S3_BUCKET_NAME'),
      Key: options.name,
    };
    const command = new DeleteObjectCommand(input);
    return this.s3.send(command);
  }

  async uploadFile(options: { name: string; file: Buffer }) {
    const input = {
      Body: options.file,
      Bucket: this.configService.get('S3_BUCKET_NAME'),
      Key: options.name,
    };
    const command = new PutObjectCommand(input);
    return this.s3.send(command);
  }

  createPresignedUrl(name: string) {
    const input = {
      Bucket: this.configService.get('S3_BUCKET_NAME'),
      Key: name,
    };
    const command = new GetObjectCommand(input);
    return getSignedUrl(this.s3, command, { expiresIn: 3600 });
  }

  async createPublicUrl(name: string) {
    if (this.configService.get('NODE_ENV') === 'local') {
      return `http://localhost:11001/${this.configService.get('S3_BUCKET_NAME')}/${name}`;
    }
    return `https://${this.configService.get('S3_BUCKET_NAME')}.s3.eu-central-1.amazonaws.com/${name}`;
  }
}
