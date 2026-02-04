import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
// needs to be imported to avoid type errors
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { IsNull, Not, Repository } from 'typeorm';

import { ImageService } from '../image/image.service';
import { Post } from '../post/entities/post.entity';
import { PostService } from '../post/post.service';
import { PageOptionsDto } from '../shared/dtos/request/PageOptions.dto';
import { PageDto } from '../shared/dtos/response/Page.dto';
import { PageMetaDto } from '../shared/dtos/response/PageMeta.dto';
import { User } from '../user/entities/user.entity';
import { ImageFilePayload } from '../utils/image';
import { addPaginationToQueryBuilder, addSearchToQueryBuilder, addTagsToQueryBuilder } from '../utils/typeormPagination';
import { VideoService } from '../video/video.service';

import { CollectionTransformer } from './collection.transformer';
import { CollectionPageOptionsDto } from './dtos/request/CollectionPageOptions.dto';
import { CreateCollectionDto } from './dtos/request/CreateCollection.dto';
import { UpdateCollectionDto } from './dtos/request/UpdateCollection.dto';
import { CollectionResponseDto } from './dtos/response/Collection.dto';
import { Collection } from './entities/collection.entity';
import { CollectionPost } from './entities/collectionPost.entity';

@Injectable()
export class CollectionService {
  constructor(
    @InjectRepository(Collection)
    private collectionRepository: Repository<Collection>,
    @InjectRepository(CollectionPost)
    private collectionPostRepository: Repository<CollectionPost>,
    private videoService: VideoService,
    private imageService: ImageService,
    @Inject(forwardRef(() => PostService))
    private postService: PostService,
    private collectionTransformer: CollectionTransformer, // Assuming this is the correct import path
  ) {}

  async createCollection(user: User, collectionDto: CreateCollectionDto, { imagefile }: ImageFilePayload) {
    const collection = new Collection();
    collection.user = user;

    if (imagefile) {
      const image = await this.imageService.uploadImage(imagefile);
      collection.image = image;
    }
    collection.title = collectionDto.title;
    collection.subheader = collectionDto.subheader;
    collection.downloadable = collectionDto.downloadable;

    const savedCollection = await this.collectionRepository.save(collection);

    const savedCollectionPosts = await this.addPostsToCollectionByUser(user, savedCollection, collectionDto.postIds);

    const foundCollection = await this.collectionRepository.findOne({
      where: {
        id: savedCollection.id,
      },
      relations: {
        user: true,
      },
    });
    return {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      ...foundCollection!,
      collectionPosts: savedCollectionPosts,
    };
  }

  async updateCollection(
    collectionId: string,
    user: User,
    collectionDto: UpdateCollectionDto,
    {
      imagefile,
    }: {
      imagefile?: Express.Multer.File;
    },
  ) {
    const collection = await this.collectionRepository.findOne({
      where: {
        id: collectionId,
        user: {
          id: user.id,
        },
      },
      relations: {
        user: true,
      },
    });

    if (!collection) {
      throw new NotFoundException();
    }

    const oldImage = collection.image;

    if (imagefile) {
      const image = await this.imageService.uploadImage(imagefile);
      collection.image = image;
      try {
        await this.imageService.deleteImage(oldImage);
      } catch (error) {
        // Dont do anything on video cleanup
        // We should implement some sort of cronjob to remove orphaned videos
      }
    }

    collection.title = collectionDto.title;
    collection.subheader = collectionDto.subheader;
    collection.downloadable = collectionDto.downloadable;
    collection.user = user;

    await this.collectionPostRepository.delete({
      collection: {
        id: collectionId,
      },
    });

    const savedCollection = await this.collectionRepository.save(collection);

    const savedCollectionPosts = await this.addPostsToCollectionByUser(user, savedCollection, collectionDto.postIds);

    return {
      ...savedCollection,
      collectionPosts: savedCollectionPosts,
    };
  }

  async deleteCollection(collectionId: string, user: User) {
    const collection = await this.collectionRepository.findOne({
      where: {
        id: collectionId,
        user: {
          id: user.id,
        },
      },
      relations: {
        user: true,
      },
    });

    if (!collection) {
      throw new NotFoundException();
    }

    await this.collectionPostRepository.delete({
      collection: {
        id: collectionId,
      },
    });
    await this.collectionRepository.remove(collection);

    try {
      await this.imageService.deleteImage(collection.image);
    } catch (error) {
      // Dont do anything on image cleanup
      // We should implement some sort of cronjob to remove orphaned images
    }
  }

  async getCollectionsWithPostsByUserPaginated(
    user: User,
    pageOptionsDto: PageOptionsDto<Collection>,
  ): Promise<PageDto<CollectionResponseDto>> {
    const userId = user.id;
    const queryBuilder = this.collectionRepository.createQueryBuilder('collection');
    queryBuilder.leftJoinAndSelect('collection.user', 'user');
    queryBuilder.where('user.id = :userId', { userId });

    addPaginationToQueryBuilder(queryBuilder, pageOptionsDto);
    addSearchToQueryBuilder(queryBuilder, pageOptionsDto, ['title', 'subheader']);

    const itemCount = await queryBuilder.getCount();
    const items = await queryBuilder.getMany();

    const itemsWithCollectionPosts = await Promise.all(
      items.map(async collection => {
        return {
          ...collection,
          collectionPosts: await this.getCollectionPostsByCollectionId(collection.id),
        };
      }),
    );

    return new PageDto(
      await Promise.all(itemsWithCollectionPosts.map(v => this.collectionTransformer.transformCollectionEntityToCollectionReponseDto(v))),
      new PageMetaDto({
        page: pageOptionsDto.page,
        take: pageOptionsDto.take,
        itemCount: itemCount,
      }),
    );
  }

  async getCollectionsWithPostsByUserIdPaginated(
    userId: string,
    pageOptionsDto: CollectionPageOptionsDto,
  ): Promise<PageDto<CollectionResponseDto>> {
    const queryBuilder = this.collectionRepository.createQueryBuilder('collection');
    queryBuilder.leftJoinAndSelect('collection.user', 'user');
    queryBuilder.where('user.id = :userId', { userId });
    queryBuilder.andWhere('collection.publishedAt IS NOT NULL');

    addPaginationToQueryBuilder(queryBuilder, pageOptionsDto);
    addSearchToQueryBuilder(queryBuilder, pageOptionsDto, ['title', 'subheader']);
    addTagsToQueryBuilder(queryBuilder, pageOptionsDto);

    const itemCount = await queryBuilder.getCount();
    const items = await queryBuilder.getMany();

    const itemsWithCollectionPosts = await Promise.all(
      items.map(async collection => {
        return {
          ...collection,
          collectionPosts: await this.getCollectionPostsByCollectionId(collection.id),
        };
      }),
    );

    return new PageDto(
      await Promise.all(itemsWithCollectionPosts.map(v => this.collectionTransformer.transformCollectionEntityToCollectionReponseDto(v))),
      new PageMetaDto({
        page: pageOptionsDto.page,
        take: pageOptionsDto.take,
        itemCount: itemCount,
      }),
    );
  }

  async getCollectionWithPostsByIdByUser(user: User, collectionId: string) {
    const collection = await this.collectionRepository.findOne({
      where: {
        id: collectionId,
        user: {
          id: user.id,
        },
      },
      relations: {
        user: true,
      },
    });

    if (!collection) {
      throw new NotFoundException();
    }

    return {
      ...collection,
      collectionPosts: await this.getCollectionPostsByCollectionId(collection.id),
    };
  }

  private async getCollectionPostsByCollectionId(collectionId: string) {
    const collectionPostsQuery = this.collectionPostRepository.createQueryBuilder('collectionPost');
    collectionPostsQuery.leftJoinAndSelect('collectionPost.post', 'post');
    collectionPostsQuery.leftJoinAndSelect('post.tags', 'tags');
    collectionPostsQuery.where('collectionPost.collection = :collectionId', { collectionId: collectionId });
    collectionPostsQuery.addOrderBy('collectionPost.order', 'ASC');
    return await collectionPostsQuery.getMany();
  }

  private async addPostsToCollectionByUser(user: User, collection: Collection, postIds: string[]) {
    const posts = await this.postService.getPostsByUserAndIds(user, postIds);
    const collectionPosts = posts
      .filter(post => post !== undefined)
      .map((post, index) => {
        const collectionPost = new CollectionPost();
        collectionPost.post = post;
        collectionPost.collection = collection;
        collectionPost.order = index;
        return collectionPost;
      });
    return this.collectionPostRepository.save(collectionPosts);
  }

  // only for seeder use
  async addPostToCollection(user: User, collectionId: Collection['id'], postId: Post['id']) {
    const [collection, post] = await Promise.all([
      this.collectionRepository.findOne({
        where: {
          id: collectionId,
          user: {
            id: user.id,
          },
        },
        relations: {
          user: true,
        },
      }),
      this.postService.findPostWithUserRelationsByPostIdAndUserId(postId, user.id),
    ]);
    if (!collection || !post) {
      throw new NotFoundException();
    }

    const maxOrder = await this.collectionPostRepository.count({
      where: {
        collection: {
          id: collectionId,
        },
      },
    });

    const collectionPost = new CollectionPost();
    collectionPost.collection = collection;
    collectionPost.post = post;
    collectionPost.order = maxOrder;
    await this.collectionPostRepository.save(collectionPost);
  }

  // public user methods
  async getPublishedCollectionsPaginated(pageOptionsDto: CollectionPageOptionsDto): Promise<PageDto<CollectionResponseDto>> {
    const queryBuilder = this.collectionRepository.createQueryBuilder('collection');
    queryBuilder.leftJoinAndSelect('collection.user', 'user').andWhere('collection.publishedAt IS NOT NULL');

    addPaginationToQueryBuilder(queryBuilder, pageOptionsDto);
    addSearchToQueryBuilder(queryBuilder, pageOptionsDto, ['title', 'subheader']);
    addTagsToQueryBuilder(queryBuilder, pageOptionsDto);

    const itemCount = await queryBuilder.getCount();
    const items = await queryBuilder.getMany();

    const itemsWithCollectionPosts = await Promise.all(
      items.map(async collection => {
        return {
          ...collection,
          collectionPosts: await this.getCollectionPostsByCollectionId(collection.id),
        };
      }),
    );

    return new PageDto(
      await Promise.all(itemsWithCollectionPosts.map(v => this.collectionTransformer.transformCollectionEntityToCollectionReponseDto(v))),
      new PageMetaDto({
        page: pageOptionsDto.page,
        take: pageOptionsDto.take,
        itemCount: itemCount,
      }),
    );
  }

  async getPublishedCollectionWithPostsById(collectionId: string) {
    const collection = await this.collectionRepository.findOne({
      where: {
        id: collectionId,
        publishedAt: Not(IsNull()),
      },
      relations: {
        user: true,
      },
    });

    if (!collection) {
      throw new NotFoundException();
    }

    return {
      ...collection,
      collectionPosts: await this.getCollectionPostsByCollectionId(collection.id),
    };
  }

  async getPublishedPostsByCollectionIdPaginated(collectionId: string, pageOptionsDto: PageOptionsDto<Post>) {
    return this.postService.getPublishedPostsByCollectionIdPaginated(collectionId, pageOptionsDto);
  }

  async updateCollectionSeenCount(collectionId: string) {
    return this.updateCollectionSeenCountBy(collectionId, 1);
  }

  async updateCollectionSeenCountBy(collectionId: string, count: number) {
    const collection = await this.collectionRepository.findOne({
      where: {
        id: collectionId,
        publishedAt: Not(IsNull()),
      },
    });

    if (!collection) {
      throw new NotFoundException();
    }

    collection.seenCount += count;
    await this.collectionRepository.save(collection);
    return this.getPublishedCollectionWithPostsById(collectionId);
  }

  async updateCollectionUpvotes(collectionId: string) {
    return this.updateCollectionUpvotesBy(collectionId, 1);
  }

  async updateCollectionUpvotesBy(collectionId: string, count: number) {
    const collection = await this.collectionRepository.findOne({
      where: {
        id: collectionId,
        publishedAt: Not(IsNull()),
      },
    });

    if (!collection) {
      throw new NotFoundException();
    }

    collection.upvotes += count;
    await this.collectionRepository.save(collection);
    return this.getPublishedCollectionWithPostsById(collectionId);
  }

  async publishCollection(collectionId: string, user: User) {
    const collection = await this.collectionRepository.findOne({
      where: {
        id: collectionId,
        publishedAt: IsNull(),
        user: {
          id: user.id,
        },
      },
    });

    if (!collection) {
      throw new NotFoundException();
    }

    collection.publishedAt = new Date();
    await this.collectionRepository.save(collection);
    return this.getPublishedCollectionWithPostsById(collectionId);
  }

  // async addVideoToCollection(collectionId: string, user: User, file: Express.Multer.File) {
  //   if (!user.mediator) {
  //     throw new BadRequestException();
  //   }
  //   const collection = await this.findCollectionWithMediatorRelationsByCollectionIdAndMediatorId(collectionId, user.mediator.id);

  //   if (!collection) {
  //     throw new NotFoundException();
  //   }
  //   const videoId = await this.videoService.uploadUnprocessedVideo(file);
  //   await this.videoService.processVideo(videoId);
  //   const video = new CollectionVideo();
  //   video.name = 'New Video';
  //   video.fileId = videoId;
  //   collection.videos = collection.videos.concat(video);
  //   return this.collectionRepository.save(collection);
  // }

  // async updateVideoInCollection(collectionId: string, user: User, videoId: string, file: Express.Multer.File) {
  //   if (!user.mediator) {
  //     throw new BadRequestException();
  //   }
  //   const collection = await this.findCollectionWithMediatorRelationsByCollectionIdAndMediatorId(collectionId, user.mediator.id);

  //   if (!collection) {
  //     throw new NotFoundException();
  //   }

  //   const video = collection.videos.find(video => video.id === videoId);
  //   if (!video) {
  //     throw new NotFoundException();
  //   }

  //   await this.videoService.deleteVideo(video.fileId);
  //   const newVideoId = await this.videoService.uploadUnprocessedVideo(file);
  //   await this.videoService.processVideo(newVideoId);

  //   video.fileId = newVideoId;
  //   return this.collectionRepository.save(collection);
  // }
}
