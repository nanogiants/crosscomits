import { Controller, Delete, Param, Post, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';

import { AccessRoles } from '../auth/decorators/entity.decorator';

import { ImageService } from './image.service';

@Controller('image')
export class ImageController {
  constructor(private readonly imageService: ImageService) {}

  @Post('/wysiwyg')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'imagefile', maxCount: 1 }]))
  @AccessRoles('mediator')
  async createPublicImage(@UploadedFiles() files: { imagefile?: Express.Multer.File[] }) {
    if (!files.imagefile || files.imagefile.length === 0) {
      throw new Error('No image file provided');
    }
    const file = files.imagefile[0];
    return this.imageService.uploadPublicWysiwygImage(file);
  }

  @Delete('/wysiwyg/:imageName')
  @AccessRoles('mediator')
  async deletePublicImage(@Param('imageName') imageName: string) {
    return this.imageService.deleteImage(imageName);
  }
}
