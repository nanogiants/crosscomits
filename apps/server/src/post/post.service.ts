import { Injectable, NotFoundException, UnauthorizedException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Not, Repository } from 'typeorm';

import { S3Service } from '../aws/s3/s3.service';
import { CollectionPost } from '../collection/entities/collectionPost.entity';
import { EmailService } from '../email/email.service';
import { ImageService } from '../image/image.service';
import { NotificationType } from '../notification/entities/notification.entity';
import { NotificationService } from '../notification/notification.service';
import { PageDto } from '../shared/dtos/response/Page.dto';
import { PageMetaDto } from '../shared/dtos/response/PageMeta.dto';
import { TagService } from '../tag/tag.service';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';
import { addPaginationToQueryBuilder, addSearchToQueryBuilder } from '../utils/typeormPagination';

import { ContactAuthorDto } from './dtos/request/ContactAuthor.dto';
import { CreatePostDto } from './dtos/request/CreatePost.dto';
import { PostPageOptionsDto } from './dtos/request/PostPageOptions.dto';
import { UpdatePostDto } from './dtos/request/UpdatePost.dto';
import { PostResponseDto } from './dtos/response/Post.dto';
import { H5PContent, HymnContent, Post } from './entities/post.entity';
import { PostTransformer } from './post.transformer';

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(Post)
    private postRepository: Repository<Post>,
    @InjectRepository(CollectionPost)
    private collectionPostRepository: Repository<CollectionPost>,
    private imageService: ImageService,
    private s3Service: S3Service,
    private tagService: TagService,
    private postTransformer: PostTransformer,
    private emailService: EmailService,
    @Inject(forwardRef(() => NotificationService))
    private notificationService: NotificationService,
    @Inject(forwardRef(() => UserService))
    private userService: UserService,
  ) {}

  async createPost(
    user: User,
    postDto: CreatePostDto,
    {
      imagefile,
    }: {
      imagefile?: Express.Multer.File;
    },
  ) {
    const post = new Post();
    post.user = user;

    if (imagefile) {
      const image = await this.imageService.uploadImage(imagefile);
      post.image = image;
    }

    post.title = postDto.title;
    post.subheader = postDto.subheader;
    post.downloadable = postDto.downloadable;
    post.upvotes = 0;
    post.seenCount = 0;
    post.type = postDto.type;
    post.content = postDto.content;
    post.status = 'draft';

    const saved = await this.postRepository.save(post);
    const foundPost = await this.postRepository.findOne({
      where: {
        id: saved.id,
      },
    });
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    return foundPost!;
  }

  async updatePost(
    postId: string,
    user: User,
    postDto: UpdatePostDto,
    {
      imagefile,
    }: {
      imagefile?: Express.Multer.File;
    },
  ) {
    const post = await this.postRepository.findOne({
      where: {
        id: postId,
        user: {
          id: user.id,
        },
      },
      relations: {
        user: true,
      },
    });

    if (!post) {
      throw new NotFoundException();
    }

    const oldImage = post.image;

    if (imagefile) {
      const image = await this.imageService.uploadImage(imagefile);
      post.image = image;

      try {
        await this.imageService.deleteImage(oldImage);
      } catch (error) {
        // Dont do anything on video cleanup
        // We should implement some sort of cronjob to remove orphaned videos
      }
    }

    post.title = postDto.title;
    post.subheader = postDto.subheader;
    post.downloadable = postDto.downloadable;
    post.upvotes = 0;
    post.seenCount = 0;
    post.content = postDto.content;
    post.user = user;

    if (postDto.tags) {
      const tags = await this.tagService.findByIds(postDto.tags.map(tag => tag.id));
      post.tags = tags;
    }

    const saved = await this.postRepository.save(post);

    return saved;
  }

  async deletePost(postId: string, user: User) {
    const post = await this.postRepository.findOne({
      where: {
        id: postId,
        user: {
          id: user.id,
        },
      },
      relations: {
        user: true,
      },
    });

    if (!post) {
      throw new NotFoundException();
    }

    await this.collectionPostRepository.delete({
      post: {
        id: postId,
      },
    });
    await this.postRepository.remove(post);

    try {
      await this.imageService.deleteImage(post.image);
    } catch (error) {
      // Dont do anything on image cleanup
      // We should implement some sort of cronjob to remove orphaned images
    }
  }

  async getAllPostsForModerationPaginated(user: User, pageOptionsDto: PostPageOptionsDto): Promise<PageDto<PostResponseDto>> {
    if (!user.roles?.includes('moderator')) {
      throw new UnauthorizedException();
    }
    const queryBuilder = this.postRepository.createQueryBuilder('post');
    queryBuilder.leftJoinAndSelect('post.user', 'user');
    queryBuilder.leftJoinAndSelect('post.tags', 'tags');
    queryBuilder.where('post.status = :status', { status: 'pending_moderation' });

    if (pageOptionsDto.tagIds?.length) {
      queryBuilder.andWhere('tags.id IN (:...tagIds)', { tagIds: pageOptionsDto.tagIds });
    }

    addPaginationToQueryBuilder(queryBuilder, pageOptionsDto);
    addSearchToQueryBuilder(queryBuilder, pageOptionsDto, ['title', 'subheader']);

    const itemCount = await queryBuilder.getCount();
    const items = await queryBuilder.getMany();

    return new PageDto(
      await Promise.all(items.map(v => this.postTransformer.transformPostEntityToPostReponseDto(v))),
      new PageMetaDto({
        page: pageOptionsDto.page,
        take: pageOptionsDto.take,
        itemCount: itemCount,
      }),
    );
  }

  async getPostsByMediatorPaginated(user: User, pageOptionsDto: PostPageOptionsDto): Promise<PageDto<PostResponseDto>> {
    const userId = user.id;
    const queryBuilder = this.postRepository.createQueryBuilder('post');
    queryBuilder.leftJoinAndSelect('post.user', 'user');
    queryBuilder.leftJoinAndSelect('post.tags', 'tags');

    queryBuilder.where('user.id = :userId', { userId });

    if (pageOptionsDto.tagIds?.length) {
      queryBuilder.andWhere('tags.id IN (:...tagIds)', { tagIds: pageOptionsDto.tagIds });
    }

    addPaginationToQueryBuilder(queryBuilder, pageOptionsDto);
    addSearchToQueryBuilder(queryBuilder, pageOptionsDto, ['title', 'subheader']);

    const itemCount = await queryBuilder.getCount();
    const items = await queryBuilder.getMany();

    return new PageDto(
      await Promise.all(items.map(v => this.postTransformer.transformPostEntityToPostReponseDto(v))),
      new PageMetaDto({
        page: pageOptionsDto.page,
        take: pageOptionsDto.take,
        itemCount: itemCount,
      }),
    );
  }

  async getPostByIdByUser(user: User, postId: string) {
    const post = await this.postRepository.findOne({
      where: {
        id: postId,
        user: {
          id: user.id,
        },
      },
      relations: {
        user: true,
      },
    });
    if (!post) {
      throw new NotFoundException();
    }
    return post;
  }

  async getPostsByUserAndIds(user: User, postIds: string[]) {
    const posts = await this.postRepository.find({
      where: {
        id: In(postIds),
        user: {
          id: user.id,
        },
      },
      relations: {
        user: true,
      },
    });
    return postIds.map(postId => posts.find(post => post.id === postId));
  }

  // public user methods
  async getPublishedPostsByUserIdPaginated(userId: string, pageOptionsDto: PostPageOptionsDto): Promise<PageDto<PostResponseDto>> {
    const queryBuilder = this.postRepository.createQueryBuilder('post');
    queryBuilder.leftJoinAndSelect('post.user', 'user');
    queryBuilder.leftJoinAndSelect('post.tags', 'tags');
    queryBuilder.where('user.id = :userId', { userId });
    queryBuilder.andWhere('post.publishedAt IS NOT NULL');

    if (pageOptionsDto.tagIds?.length) {
      queryBuilder.andWhere('tags.id IN (:...tagIds)', { tagIds: pageOptionsDto.tagIds });
    }

    addPaginationToQueryBuilder(queryBuilder, pageOptionsDto);
    addSearchToQueryBuilder(queryBuilder, pageOptionsDto, ['title', 'subheader']);

    const itemCount = await queryBuilder.getCount();
    const items = await queryBuilder.getMany();

    return new PageDto(
      await Promise.all(items.map(v => this.postTransformer.transformPostEntityToPostReponseDto(v))),
      new PageMetaDto({
        page: pageOptionsDto.page,
        take: pageOptionsDto.take,
        itemCount: itemCount,
      }),
    );
  }

  async getPublishedPostsPaginated(pageOptionsDto: PostPageOptionsDto): Promise<PageDto<PostResponseDto>> {
    const queryBuilder = this.postRepository.createQueryBuilder('post');
    queryBuilder.leftJoinAndSelect('post.user', 'user');
    queryBuilder.leftJoinAndSelect('post.tags', 'tags');
    queryBuilder.where('post.publishedAt IS NOT NULL');

    if (pageOptionsDto.tagIds?.length) {
      queryBuilder.andWhere('tags.id IN (:...tagIds)', { tagIds: pageOptionsDto.tagIds });
    }

    addPaginationToQueryBuilder(queryBuilder, pageOptionsDto);
    addSearchToQueryBuilder(queryBuilder, pageOptionsDto, ['title', 'subheader']);

    const itemCount = await queryBuilder.getCount();
    const items = await queryBuilder.getMany();

    return new PageDto(
      await Promise.all(items.map(v => this.postTransformer.transformPostEntityToPostReponseDto(v))),
      new PageMetaDto({
        page: pageOptionsDto.page,
        take: pageOptionsDto.take,
        itemCount: itemCount,
      }),
    );
  }

  async getPublishedPostById(postId: string) {
    const post = await this.postRepository.findOne({
      where: {
        id: postId,
        publishedAt: Not(IsNull()),
      },
      relations: {
        user: true,
      },
    });
    if (!post) {
      throw new NotFoundException();
    }
    return post;
  }

  async getPublishedPostsByCollectionIdPaginated(collectionId: string, pageOptionsDto: PostPageOptionsDto) {
    const queryBuilder = this.postRepository.createQueryBuilder('post');
    queryBuilder.leftJoinAndSelect('post.user', 'user');
    queryBuilder.leftJoinAndSelect('post.tags', 'tags');
    queryBuilder.leftJoinAndSelect('post.collections', 'collection');

    queryBuilder.where('collection.id = :collectionId', { collectionId });
    queryBuilder.andWhere('post.publishedAt IS NOT NULL');

    if (pageOptionsDto.tagIds?.length) {
      queryBuilder.andWhere('tags.id IN (:...tagIds)', { tagIds: pageOptionsDto.tagIds });
    }
    addPaginationToQueryBuilder(queryBuilder, pageOptionsDto);
    addSearchToQueryBuilder(queryBuilder, pageOptionsDto, ['title', 'subheader']);

    const itemCount = await queryBuilder.getCount();
    const items = await queryBuilder.getMany();

    return new PageDto(
      await Promise.all(items.map(v => this.postTransformer.transformPostEntityToPostReponseDto(v))),
      new PageMetaDto({
        page: pageOptionsDto.page,
        take: pageOptionsDto.take,
        itemCount: itemCount,
      }),
    );
  }

  async updatePostSeenCount(postId: string) {
    return this.updatePostSeenCountBy(postId, 1);
  }

  async updatePostSeenCountBy(postId: string, count: number) {
    const post = await this.postRepository.findOne({
      where: {
        id: postId,
        publishedAt: Not(IsNull()),
      },
    });
    if (!post) {
      throw new NotFoundException();
    }
    post.seenCount += count;
    return this.postRepository.save(post);
  }

  async updatePostUpvotes(postId: string) {
    return this.updatePostUpvotesBy(postId, 1);
  }

  async updatePostUpvotesBy(postId: string, count: number) {
    const post = await this.postRepository.findOne({
      where: {
        id: postId,
        publishedAt: Not(IsNull()),
      },
    });
    if (!post) {
      throw new NotFoundException();
    }
    post.upvotes += count;
    return this.postRepository.save(post);
  }

  async deleteAllH5PContentsByH5PContentId(h5pContentId: string) {
    const h5pPosts = await this.postRepository.find({
      where: {
        type: 'h5p',
      },
    });

    for (const post of h5pPosts) {
      post.content = (post.content as H5PContent[]).filter(content => content.value.h5p.contentId !== h5pContentId);
      await this.postRepository.save(post);
    }
  }

  async deleteAllHymnContentsByHymnContentId(user: User, hymnId: string) {
    const hymnPosts = await this.postRepository.find({
      where: {
        type: 'hymn',
        user: {
          id: user.id,
        },
      },
    });

    for (const post of hymnPosts) {
      post.content = (post.content as HymnContent[]).filter(content => content.value.hymn !== hymnId);
      await this.postRepository.save(post);
    }
  }

  // async addVideoToPost(postId: string, user: User, file: Express.Multer.File) {
  //   if (!user.mediator) {
  //     throw new BadRequestException();
  //   }
  //   const post = await this.findPostWithMediatorRelationsByPostIdAndMediatorId(postId, user.mediator.id);

  //   if (!post) {
  //     throw new NotFoundException();
  //   }
  //   const videoId = await this.videoService.uploadUnprocessedVideo(file);
  //   await this.videoService.processVideo(videoId);
  //   const video = new PostVideo();
  //   video.name = 'New Video';
  //   video.fileId = videoId;
  //   post.videos = post.videos.concat(video);
  //   return this.postRepository.save(post);
  // }

  // async updateVideoInPost(postId: string, user: User, videoId: string, file: Express.Multer.File) {
  //   if (!user.mediator) {
  //     throw new BadRequestException();
  //   }
  //   const post = await this.findPostWithMediatorRelationsByPostIdAndMediatorId(postId, user.mediator.id);

  //   if (!post) {
  //     throw new NotFoundException();
  //   }

  //   const video = post.videos.find(video => video.id === videoId);
  //   if (!video) {
  //     throw new NotFoundException();
  //   }

  //   await this.videoService.deleteVideo(video.fileId);
  //   const newVideoId = await this.videoService.uploadUnprocessedVideo(file);
  //   await this.videoService.processVideo(newVideoId);

  //   video.fileId = newVideoId;
  //   return this.postRepository.save(post);
  // }

  public findPostWithUserRelationsByPostIdAndUserId(postId: string, userId: string) {
    return this.postRepository.findOne({
      where: {
        id: postId,
        user: {
          id: userId,
        },
      },
      relations: {
        user: true,
      },
    });
  }

  async getPostForModeration(postId: string) {
    const post = await this.postRepository.findOne({
      where: {
        id: postId,
      },
      relations: {
        user: true,
      },
    });
    if (!post) {
      throw new NotFoundException();
    }
    return post;
  }

  async requestPublish(postId: string, user: User) {
    const post = await this.postRepository.findOne({
      where: {
        id: postId,
        user: { id: user.id },
      },
    });
    if (!post) throw new NotFoundException();
    if (post.status !== 'draft') throw new Error('Already requested or published');
    post.status = 'pending_moderation';

    const savedPost = await this.postRepository.save(post);

    // Send notifications to moderators and admins
    const moderators = await this.userService.findUsersByRoles(['moderator', 'admin']);

    const notificationPromises = moderators.map(moderator =>
      this.notificationService.create({
        userId: moderator.id,
        title: 'Neuer Beitrag zur Prüfung',
        description: `Der Beitrag "${post.title}" wartet auf Freigabe.`,
        icon: 'article',
        type: NotificationType.POST_PENDING_MODERATION,
        payload: {
          postId: post.id,
          postTitle: post.title,
          authorName: `${user.firstname} ${user.lastname}`,
          authorId: user.id,
        },
      }),
    );

    await Promise.all(notificationPromises);

    return savedPost;
  }

  async approvePost(postId: string) {
    const post = await this.postRepository.findOne({ where: { id: postId } });
    if (!post) throw new NotFoundException();
    if (post.status !== 'pending_moderation') throw new Error('Not pending moderation');
    post.status = 'published';
    post.publishedAt = new Date();
    return this.postRepository.save(post);
  }

  async rejectPost(postId: string) {
    const post = await this.postRepository.findOne({ where: { id: postId } });
    if (!post) throw new NotFoundException();
    if (post.status !== 'pending_moderation') throw new Error('Not pending moderation');
    post.status = 'rejected';
    return this.postRepository.save(post);
  }

  async contactAuthor(postId: string, contactAuthorDto: ContactAuthorDto) {
    const post = await this.postRepository.findOne({
      where: { id: postId, status: 'published' },
      relations: ['user'],
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (!post.user) {
      throw new NotFoundException('Post author not found');
    }

    // Send email to the post author using the email service
    await this.emailService.sendContactAuthorEmail({
      authorEmail: post.user.email,
      authorName: `${post.user.firstname} ${post.user.lastname}`,
      contactEmail: contactAuthorDto.email,
      contactSubject: contactAuthorDto.title,
      contactMessage: contactAuthorDto.message,
      postTitle: post.title,
      postId: post.id,
    });
  }
}
