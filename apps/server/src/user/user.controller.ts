import { Body, Controller, Get, NotFoundException, Param, Put, Query, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';

import { AccessRoles } from '../auth/decorators/entity.decorator';
import { Public } from '../auth/decorators/publicroute';
import { RequestEntity } from '../auth/decorators/requestEntity.decorator';
import { CollectionPageOptionsDto } from '../collection/dtos/request/CollectionPageOptions.dto';
import { Post as PostEntity } from '../post/entities/post.entity';
import { PostService } from '../post/post.service';
import { PageOptionsDto } from '../shared/dtos/request/PageOptions.dto';

import { UpdateUserRequestDto } from './dtos/request/UpdateUser.dto';
import { User } from './entities/user.entity';
import { UserService } from './user.service';
import { UserTransformer } from './user.transformer';

@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private userTransformer: UserTransformer,
    private readonly postService: PostService,
  ) {}

  @Get('/self')
  async findSelf(@RequestEntity() user: User) {
    return this.userTransformer.transformUserEntityToUserReponseDto(user);
  }

  @Put('/self')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'imagefile', maxCount: 1 }]))
  @AccessRoles('mediator')
  async updateProfileSelf(
    @RequestEntity() user: User,
    @Body() payload: UpdateUserRequestDto,
    @UploadedFiles() files: { imagefile?: Express.Multer.File[] },
  ) {
    const updatedSelf = await this.userService.update(user.id, payload, {
      imagefile: files.imagefile?.[0],
    });
    return this.userTransformer.transformUserEntityToUserReponseDto(updatedSelf);
  }

  @Get('/mediators')
  @Public()
  async getAllMediatorsPaginated(@Query() pageOptionsDto: PageOptionsDto<User>) {
    return this.userService.getAllMediatorsPaginated(pageOptionsDto);
  }

  @Get('/mediators/:id')
  @Public()
  async getMediator(@Param('id') userId: string) {
    return this.userService.getMediatorById(userId);
  }

  @Get(':id/collections')
  @Public()
  async getUserCollections(@Param('id') userId: string, @Query() pageOptionsDto: CollectionPageOptionsDto) {
    return this.userService.getAllCollectionsByUserIdPaginated(userId, pageOptionsDto);
  }

  @Get(':id/posts')
  @Public()
  async getUserPosts(@Param('id') userId: string, @Query() pageOptionsDto: PageOptionsDto<PostEntity>) {
    return this.postService.getPublishedPostsByUserIdPaginated(userId, pageOptionsDto);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    const user = await this.userService.findOneById(id);
    if (user === null) {
      throw new NotFoundException();
    }
    return this.userTransformer.transformUserEntityToUserReponseDto(user);
  }
}
