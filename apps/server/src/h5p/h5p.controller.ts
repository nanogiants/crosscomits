import * as H5P from '@lumieducation/h5p-server';
import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UnauthorizedException } from '@nestjs/common';

import { Public } from '../auth/decorators/publicroute';
import { RequestEntity } from '../auth/decorators/requestEntity.decorator';
import { PostService } from '../post/post.service';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';
import { removeNullValues } from '../utils/object';

import { H5PEditorService } from './services/h5p-editor.service';
import { H5PPlayerService } from './services/h5p-player.service';
import { getAnonymousH5PUser } from './utils/anonymoususer';

// Define the DTO for content creation
class CreateH5PContentDto {
  params: {
    params: H5P.ContentParameters;
    metadata: H5P.IContentMetadata;
  };
  library: string;
}

@Controller('h5p-content')
export class H5PController {
  constructor(
    private readonly editorService: H5PEditorService,
    private readonly playerService: H5PPlayerService,
    private readonly postService: PostService,
    private readonly userService: UserService,
  ) {}

  @Post()
  async createContent(@Body() body: CreateH5PContentDto, @RequestEntity() user: User) {
    if (!body.params?.params || !body.params?.metadata || !body.library || !user) {
      throw new BadRequestException('Malformed request');
    }

    try {
      const { id: contentId, metadata } = await this.editorService
        .getEditor()
        // @ts-expect-error undefined is allowed for new content
        .saveOrUpdateContentReturnMetaData(undefined, body.params.params, body.params.metadata, body.library, user);

      await this.userService.addH5PContentIdToUser(user, contentId);
      return { contentId, metadata };
    } catch (error) {
      // Log the error for debugging
      console.error('Error creating H5P content:', error);
      throw error; // NestJS will handle the error response
    }
  }

  @Patch(':contentId')
  async updateContent(@Param('contentId') contentId: string, @Body() body: CreateH5PContentDto, @RequestEntity() user: User) {
    if (!body.params?.params || !body.params?.metadata || !body.library || !user) {
      throw new BadRequestException('Malformed request');
    }
    // The lib does NOT check if the user is allowed to list content, so we need to check it ourselves
    if (!user.h5pIds.includes(contentId)) {
      throw new UnauthorizedException('You are not authorized to update this H5P content');
    }

    const cleanedUpMetadata = removeNullValues(body.params.metadata);

    try {
      const { id, metadata } = await this.editorService
        .getEditor()
        .saveOrUpdateContentReturnMetaData(contentId, body.params.params, cleanedUpMetadata, body.library, user);

      return { contentId: id, metadata };
    } catch (error) {
      console.error('Error updating H5P content:', error);
      throw error;
    }
  }

  @Delete(':contentId')
  async deleteContent(@Param('contentId') contentId: string, @RequestEntity() user: User) {
    try {
      // The lib does NOT check if the user is allowed to list content, so we need to check it ourselves
      if (!user.h5pIds.includes(contentId)) {
        throw new UnauthorizedException('You are not authorized to update this H5P content');
      }
      await this.editorService.getEditor().deleteContent(contentId, user);
      await this.userService.deleteH5PContentIdFromUser(user, contentId);
      await this.postService.deleteAllH5PContentsByH5PContentId(contentId);
      return { message: `Content ${contentId} successfully deleted.` };
    } catch (error) {
      console.error(`Error deleting content with id ${contentId}:`, error);
      throw error;
    }
  }

  @Get(':contentId/play')
  @Public()
  async playContent(
    @Param('contentId') contentId: string,
    @Req() req: { language?: string },
    @RequestEntity() user?: User,
    @Query('contextId') contextId?: string,
    @Query('asUserId') asUserId?: string,
    @Query('readOnlyState') readOnlyState?: string,
  ) {
    try {
      // TODO: languageOverride from the server example
      const language = req.language ?? 'de';

      const content = await this.playerService.getPlayer().render(contentId, user ?? getAnonymousH5PUser(), language, {
        contextId,
        asUserId,
        readOnlyState: readOnlyState === 'yes',
        ignoreUserPermissions: true, // Always ignore user permissions for public content
      });

      return content;
    } catch (error) {
      console.error('Error playing H5P content:', error);
      throw error;
    }
  }

  @Get(':contentId/edit')
  async getEditorContent(@Param('contentId') contentId: string, @Req() req: { language?: string }, @RequestEntity() user: User) {
    try {
      // The lib does NOT check if the user is allowed to list content, so we need to check it ourselves
      if (contentId !== 'undefined' && !user.h5pIds.includes(contentId)) {
        throw new UnauthorizedException('You are not authorized to update this H5P content');
      }
      // TODO: languageOverride from the server example
      const language = req.language ?? 'de';
      const editorModel = await this.editorService
        .getEditor()
        // @ts-expect-error The H5P types don't properly handle undefined for new content
        .render(contentId === 'undefined' ? undefined : contentId, language, user);

      if (!contentId || contentId === 'undefined') {
        return editorModel;
      }

      const content = await this.editorService.getEditor().getContent(contentId, user);
      return {
        ...editorModel,
        library: content.library,
        metadata: content.params.metadata,
        params: content.params.params,
      };
    } catch (error) {
      console.error('Error getting editor content:', error);
      throw error;
    }
  }

  @Get()
  async listContent(@RequestEntity() user: User) {
    try {
      // The lib does NOT check if the user is allowed to list content, so we need to check it ourselves
      const contentIds = await this.editorService.getEditor().contentManager.listContent(user);
      const ownedContentIds = contentIds.filter(id => user.h5pIds.includes(id));
      const contentObjects = await Promise.all(
        ownedContentIds.map(async id => {
          const content = await this.editorService.getEditor().contentManager.getContentMetadata(id, user);
          return {
            contentId: id,
            title: content.title,
            mainLibrary: content.mainLibrary,
          };
        }),
      );

      return contentObjects;
    } catch (error) {
      console.error('Error listing H5P content:', error);
      throw new UnauthorizedException('You are not authorized to list H5P content');
    }
  }
}
