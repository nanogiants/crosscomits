import {
  Body,
  Controller,
  Delete,
  forwardRef,
  Get,
  HttpStatus,
  Inject,
  Param,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';

import { AccessRoles } from '../auth/decorators/entity.decorator';
import { Public } from '../auth/decorators/publicroute';
import { RequestEntity } from '../auth/decorators/requestEntity.decorator';
import { User } from '../user/entities/user.entity';

import { ContactAuthorDto } from './dtos/request/ContactAuthor.dto';
import { CreatePostDto } from './dtos/request/CreatePost.dto';
import { PostPageOptionsDto } from './dtos/request/PostPageOptions.dto';
import { UpdatePostDto } from './dtos/request/UpdatePost.dto';
import { PostService } from './post.service';
import { PostTransformer } from './post.transformer';

@Controller('post')
export class PostController {
  constructor(
    private readonly postService: PostService,
    @Inject(forwardRef(() => PostTransformer))
    private postTransformer: PostTransformer,
  ) {}

  @Post()
  @UseInterceptors(FileFieldsInterceptor([{ name: 'imagefile', maxCount: 1 }]))
  @AccessRoles('mediator')
  async createPost(
    @RequestEntity() mediator: User,
    @Body() createPostDto: CreatePostDto,
    @UploadedFiles() files: { imagefile?: Express.Multer.File[] },
  ) {
    const post = await this.postService.createPost(mediator, createPostDto, {
      imagefile: files.imagefile?.[0],
    });
    return this.postTransformer.transformPostEntityToPostReponseDto(post);
  }

  @Delete(':id')
  @AccessRoles('mediator')
  async deletePost(@Param('id') postId: string, @RequestEntity() mediator: User) {
    await this.postService.deletePost(postId, mediator);
    return HttpStatus.OK;
  }

  @Put(':id')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'imagefile', maxCount: 1 }]))
  @AccessRoles('mediator')
  async updatePost(
    @Param('id') postId: string,
    @RequestEntity() mediator: User,
    @Body() updatePostDto: UpdatePostDto,
    @UploadedFiles() files: { imagefile?: Express.Multer.File[] },
  ) {
    const post = await this.postService.updatePost(postId, mediator, updatePostDto, {
      imagefile: files.imagefile?.[0],
    });
    return this.postTransformer.transformPostEntityToPostReponseDto(post);
  }

  @Get('mediator')
  @AccessRoles('mediator')
  async getPostsByMediator(@Query() pageOptionsDto: PostPageOptionsDto, @RequestEntity() mediator: User) {
    return this.postService.getPostsByMediatorPaginated(mediator, pageOptionsDto);
  }

  @Get('mediator/:id')
  @AccessRoles('mediator')
  async getPostByIdByMediator(@Param('id') postId: string, @RequestEntity() user: User) {
    const post = await this.postService.getPostByIdByUser(user, postId);
    return this.postTransformer.transformPostEntityToPostReponseDto(post);
  }

  // public methods
  @Get()
  @Public()
  async getPosts(@Query() pageOptionsDto: PostPageOptionsDto) {
    return this.postService.getPublishedPostsPaginated(pageOptionsDto);
  }

  @Get(':id')
  @Public()
  async getPost(@Param('id') postId: string) {
    const post = await this.postService.getPublishedPostById(postId);
    return this.postTransformer.transformPostEntityToPostReponseDto(post);
  }

  @Post(':id/request-publish')
  @AccessRoles('mediator')
  async requestPublish(@Param('id') postId: string, @RequestEntity() mediator: User) {
    const post = await this.postService.requestPublish(postId, mediator);
    return this.postTransformer.transformPostEntityToPostReponseDto(post);
  }

  @Post(':id/approve')
  @AccessRoles('moderator')
  async approvePost(@Param('id') postId: string) {
    const post = await this.postService.approvePost(postId);
    return this.postTransformer.transformPostEntityToPostReponseDto(post);
  }

  @Post(':id/reject')
  @AccessRoles('moderator')
  async rejectPost(@Param('id') postId: string) {
    const post = await this.postService.rejectPost(postId);
    return this.postTransformer.transformPostEntityToPostReponseDto(post);
  }

  @Post(':id/contact-author')
  @Public()
  async contactAuthor(@Param('id') postId: string, @Body() contactAuthorDto: ContactAuthorDto) {
    await this.postService.contactAuthor(postId, contactAuthorDto);
    return HttpStatus.OK;
  }

  // @Post(':id/video')
  // @AccessRoles('mediator')
  // @UseInterceptors(FileInterceptor('file'))
  // async addVideoToPost(@UploadedFile() file: Express.Multer.File, @Param('id') postId: string, @RequestEntity() mediator: User) {
  //   const post = await this.postService.addVideoToPost(postId, mediator, file);
  //   return this.postTransformer.transformPostEntityToPostReponseDto(post);
  // }

  // @Put(':id/video/:videoId')
  // @AccessRoles('mediator')
  // @UseInterceptors(FileInterceptor('file'))
  // async updateVideoInPost(
  //   @UploadedFile() file: Express.Multer.File,
  //   @Param('id') postId: string,
  //   @Param('videoId') videoId: string,
  //   @RequestEntity() mediator: User,
  // ) {
  //   const post = await this.postService.updateVideoInPost(postId, mediator, videoId, file);
  //   return this.postTransformer.transformPostEntityToPostReponseDto(post);
  // }
}
