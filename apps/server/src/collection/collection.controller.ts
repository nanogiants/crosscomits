import { Body, Controller, Delete, Get, HttpStatus, Param, Post, Put, Query, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';

import { AccessRoles } from '../auth/decorators/entity.decorator';
import { Public } from '../auth/decorators/publicroute';
import { RequestEntity } from '../auth/decorators/requestEntity.decorator';
import { Post as PostEntity } from '../post/entities/post.entity';
import { PageOptionsDto } from '../shared/dtos/request/PageOptions.dto';
import { User } from '../user/entities/user.entity';

import { CollectionService } from './collection.service';
import { CollectionTransformer } from './collection.transformer';
import { CollectionPageOptionsDto } from './dtos/request/CollectionPageOptions.dto';
import { CreateCollectionDto } from './dtos/request/CreateCollection.dto';
import { UpdateCollectionDto } from './dtos/request/UpdateCollection.dto';
import { Collection } from './entities/collection.entity';

@Controller('collection')
export class CollectionController {
  constructor(
    private readonly collectionService: CollectionService,
    private collectionTransformer: CollectionTransformer,
  ) {}

  @Post()
  @UseInterceptors(FileFieldsInterceptor([{ name: 'imagefile', maxCount: 1 }]))
  @AccessRoles('mediator')
  async createCollection(
    @RequestEntity() mediator: User,
    @Body() createCollectionDto: CreateCollectionDto,
    @UploadedFiles() files: { imagefile?: Express.Multer.File[] },
  ) {
    const collection = await this.collectionService.createCollection(mediator, createCollectionDto, {
      imagefile: files.imagefile?.[0],
    });
    return this.collectionTransformer.transformCollectionEntityToCollectionReponseDto(collection);
  }

  @Post(':id/publish')
  @AccessRoles('mediator')
  async publishCollection(@Param('id') collectionId: string, @RequestEntity() mediator: User) {
    const collection = await this.collectionService.publishCollection(collectionId, mediator);
    return this.collectionTransformer.transformCollectionEntityToCollectionReponseDto(collection);
  }

  @Delete(':id')
  @AccessRoles('mediator')
  async deleteCollection(@Param('id') collectionId: string, @RequestEntity() mediator: User) {
    await this.collectionService.deleteCollection(collectionId, mediator);
    return HttpStatus.OK;
  }

  @Put(':id')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'imagefile', maxCount: 1 }]))
  @AccessRoles('mediator')
  async updateCollection(
    @Param('id') collectionId: string,
    @RequestEntity() mediator: User,
    @Body() updateCollectionDto: UpdateCollectionDto,
    @UploadedFiles() files: { imagefile?: Express.Multer.File[] },
  ) {
    const collection = await this.collectionService.updateCollection(collectionId, mediator, updateCollectionDto, {
      imagefile: files.imagefile?.[0],
    });
    return this.collectionTransformer.transformCollectionEntityToCollectionReponseDto(collection);
  }

  @Get('mediator')
  @AccessRoles('mediator')
  async getCollectionsByMediator(@Query() pageOptionsDto: PageOptionsDto<Collection>, @RequestEntity() user: User) {
    return this.collectionService.getCollectionsWithPostsByUserPaginated(user, pageOptionsDto);
  }

  @Get('mediator/:id')
  @AccessRoles('mediator')
  async getCollectionByIdByMediator(@Param('id') collectionId: string, @RequestEntity() user: User) {
    const collection = await this.collectionService.getCollectionWithPostsByIdByUser(user, collectionId);
    return this.collectionTransformer.transformCollectionEntityToCollectionReponseDto(collection);
  }

  @Get()
  @Public()
  async getCollections(@Query() pageOptionsDto: CollectionPageOptionsDto) {
    return this.collectionService.getPublishedCollectionsPaginated(pageOptionsDto);
  }

  @Get(':id')
  @Public()
  async getCollection(@Param('id') collectionId: string) {
    const collection = await this.collectionService.getPublishedCollectionWithPostsById(collectionId);
    return this.collectionTransformer.transformCollectionEntityToCollectionReponseDto(collection);
  }

  @Get(':id/posts')
  @Public()
  async getPostsInCollection(@Param('id') collectionId: string, @Query() pageOptionsDto: PageOptionsDto<PostEntity>) {
    return this.collectionService.getPublishedPostsByCollectionIdPaginated(collectionId, pageOptionsDto);
  }

  // @Post(':id/video')
  // @AccessRoles('mediator')
  // @UseInterceptors(FileInterceptor('file'))
  // async addVideoToCollection(@UploadedFile() file: Express.Multer.File, @Param('id') collectionId: string, @RequestEntity() mediator: User) {
  //   const collection = await this.collectionService.addVideoToCollection(collectionId, mediator, file);
  //   return this.collectionTransformer.transformCollectionEntityToCollectionReponseDto(collection);
  // }

  // @Put(':id/video/:videoId')
  // @AccessRoles('mediator')
  // @UseInterceptors(FileInterceptor('file'))
  // async updateVideoInCollection(
  //   @UploadedFile() file: Express.Multer.File,
  //   @Param('id') collectionId: string,
  //   @Param('videoId') videoId: string,
  //   @RequestEntity() mediator: User,
  // ) {
  //   const collection = await this.collectionService.updateVideoInCollection(collectionId, mediator, videoId, file);
  //   return this.collectionTransformer.transformCollectionEntityToCollectionReponseDto(collection);
  // }
}
