import { Injectable } from '@nestjs/common';
// needs to be imported to avoid type errors
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Multer } from 'multer';
import { v4 as uuid } from 'uuid';

import { S3Service } from '../aws/s3/s3.service';
import { ConfigService } from '../config/config.service';

@Injectable()
export class ImageService {
  private readonly PRIVATE_IMAGE_DIRECTORY = 'images';
  private readonly PUBLIC_IMAGE_DIRECTORY = 'wysiwyg/images';

  constructor(
    private readonly configService: ConfigService,
    private readonly s3Service: S3Service,
  ) {}

  listS3Entries() {
    return this.s3Service.getAllObjects();
  }

  async uploadImage(file: Express.Multer.File) {
    const fileId = uuid();
    const filePath = `${this.PRIVATE_IMAGE_DIRECTORY}/${fileId}.png`;
    await this.s3Service.uploadFile({
      name: filePath,
      file: file.buffer,
    });
    return filePath;
  }

  async uploadPublicWysiwygImage(file: Express.Multer.File) {
    const fileId = uuid();
    const filePath = `${this.PUBLIC_IMAGE_DIRECTORY}/${fileId}.png`;
    await this.s3Service.uploadFile({
      name: filePath,
      file: file.buffer,
    });
    return this.s3Service.createPublicUrl(filePath);
  }

  bufferToBase64(buffer: Buffer) {
    return buffer.toString('base64');
  }

  async deleteImage(imageName: string) {
    return await this.s3Service.deleteFile({ name: imageName });
  }
}
