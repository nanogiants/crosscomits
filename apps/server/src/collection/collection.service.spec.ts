import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DeleteResult, Repository } from 'typeorm';

import { collectionFactory } from '../__test__/utils/factories/entities/collection.factory';
import { collectionPostFactory } from '../__test__/utils/factories/entities/collectionPost.factory';
import { postFactory } from '../__test__/utils/factories/entities/post.factory';
import { userFactory } from '../__test__/utils/factories/entities/user.factory';
import { multerFileFactory } from '../__test__/utils/factories/multerfile';
import { S3Service } from '../aws/s3/s3.service';
import { ImageService } from '../image/image.service';
import { PostService } from '../post/post.service';
import { Order, PageOptionsDto } from '../shared/dtos/request/PageOptions.dto';
import { VideoService } from '../video/video.service';

import { CollectionService } from './collection.service';
import { CollectionTransformer } from './collection.transformer';
import { Collection } from './entities/collection.entity';
import { CollectionPost } from './entities/collectionPost.entity';

describe('CollectionService', () => {
  let service: CollectionService;
  let collectionRepository: Repository<Collection>;
  let collectionPostRepository: Repository<CollectionPost>;

  const mockImageService = {
    uploadImage: jest.fn(),
    deleteImage: jest.fn(),
  };

  const mockVideoService = {
    uploadVideo: jest.fn(),
    deleteVideo: jest.fn(),
  };

  const mockS3Service = {
    getFileUrl: jest.fn(),
    createPresignedUrl: jest.fn().mockImplementation(() => 'presigned-url'),
  };

  const mockPostService = {
    getPostsByUserAndIds: jest.fn(),
    findPostWithUserRelationsByPostIdAndUserId: jest.fn(),
    getPublishedPostsByCollectionIdPaginated: jest.fn(),
  };

  const mockCollectionTransformer = {
    transformCollectionEntityToCollectionReponseDto: jest.fn().mockImplementation(collection => collection),
  };

  const getQueryBuilderMock = (getManyResult: any, alias: string) =>
    ({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      innerJoin: jest.fn().mockReturnThis(),
      distinct: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orWhere: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(1),
      getMany: jest.fn().mockResolvedValue(getManyResult),
      alias,
    }) as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CollectionService,
        {
          provide: getRepositoryToken(Collection),
          useClass: Repository,
        },
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
        {
          provide: getRepositoryToken(CollectionPost),
          useClass: Repository,
        },
        {
          provide: ImageService,
          useValue: mockImageService,
        },
        {
          provide: VideoService,
          useValue: mockVideoService,
        },
        {
          provide: PostService,
          useValue: mockPostService,
        },
        {
          provide: CollectionTransformer,
          useValue: mockCollectionTransformer,
        },
      ],
    }).compile();

    service = module.get<CollectionService>(CollectionService);
    collectionRepository = module.get<Repository<Collection>>(getRepositoryToken(Collection));
    collectionPostRepository = module.get<Repository<CollectionPost>>(getRepositoryToken(CollectionPost));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createCollection', () => {
    it('should create a collection with image', async () => {
      const user = userFactory();
      const image = multerFileFactory({ mimetype: 'image/jpeg' });
      const collection = collectionFactory({ user });
      const posts = [postFactory()];
      const collectionPosts = [collectionPostFactory({ post: posts[0], collection })];

      jest.spyOn(collectionRepository, 'save').mockResolvedValueOnce(collection);
      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce({ ...collection, user });
      jest.spyOn(mockImageService, 'uploadImage').mockResolvedValueOnce('image-id');
      jest.spyOn(mockPostService, 'getPostsByUserAndIds').mockResolvedValueOnce(posts);
      jest.spyOn(collectionPostRepository, 'save').mockResolvedValueOnce(collectionPosts as any);

      const result = await service.createCollection(
        user,
        {
          title: collection.title,
          subheader: collection.subheader,
          downloadable: collection.downloadable,
          postIds: [posts[0].id],
          tags: [],
        },
        { imagefile: image },
      );

      expect(result).toEqual({
        ...collection,
        user,
        collectionPosts,
      });
      expect(mockImageService.uploadImage).toHaveBeenCalledWith(image);
      expect(collectionRepository.save).toHaveBeenCalled();
      expect(mockPostService.getPostsByUserAndIds).toHaveBeenCalled();
      expect(collectionPostRepository.save).toHaveBeenCalled();
    });

    it('should throw BadRequestException when user is not a mediator', async () => {
      const user = userFactory();
      jest.spyOn(collectionRepository, 'save').mockRejectedValueOnce(new Error('Bad Request'));

      await expect(
        service.createCollection(
          user,
          {
            title: 'Test',
            subheader: 'Test',
            downloadable: true,
            postIds: [],
            tags: [],
          },
          {},
        ),
      ).rejects.toThrow();
    });
  });

  describe('updateCollection', () => {
    it('should update a collection', async () => {
      const user = userFactory();
      const collection = collectionFactory({ user });
      const updatedCollection = collectionFactory({ id: collection.id, title: 'Updated Title', user });
      const posts = [postFactory()];
      const collectionPosts = [collectionPostFactory({ post: posts[0], collection: updatedCollection })];

      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(collection);
      jest.spyOn(collectionRepository, 'save').mockResolvedValueOnce(updatedCollection);
      jest.spyOn(mockPostService, 'getPostsByUserAndIds').mockResolvedValueOnce(posts);
      jest.spyOn(collectionPostRepository, 'delete').mockResolvedValueOnce({ affected: 1 } as DeleteResult);
      jest.spyOn(collectionPostRepository, 'save').mockResolvedValueOnce(collectionPosts as any);

      const result = await service.updateCollection(
        collection.id,
        user,
        {
          title: updatedCollection.title,
          subheader: updatedCollection.subheader,
          downloadable: updatedCollection.downloadable,
          postIds: [posts[0].id],
          tags: [],
        },
        {},
      );

      expect(result).toEqual({
        ...updatedCollection,
        collectionPosts,
      });
    });

    it('should throw NotFoundException when collection not found', async () => {
      const user = userFactory();
      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(null);

      await expect(
        service.updateCollection(
          'non-existent-id',
          user,
          {
            title: 'Test',
            subheader: 'Test',
            downloadable: true,
            postIds: [],
            tags: [],
          },
          {},
        ),
      ).rejects.toThrow('Not Found');
    });
  });

  describe('deleteCollection', () => {
    it('should delete a collection', async () => {
      const user = userFactory();
      const collection = collectionFactory({ user });

      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(collection);
      jest.spyOn(collectionRepository, 'remove').mockResolvedValueOnce(collection);
      jest.spyOn(collectionPostRepository, 'delete').mockResolvedValueOnce({ affected: 1 } as DeleteResult);

      await service.deleteCollection(collection.id, user);

      expect(collectionRepository.remove).toHaveBeenCalledWith(collection);
      expect(collectionPostRepository.delete).toHaveBeenCalled();
    });

    it('should throw NotFoundException when collection not found', async () => {
      const user = userFactory();
      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(null);

      await expect(service.deleteCollection('non-existent-id', user)).rejects.toThrow('Not Found');
    });
  });

  describe('getCollectionsWithPostsByMediatorPaginated', () => {
    it('should return paginated collections with posts for mediator', async () => {
      const user = userFactory();
      const collections = [collectionFactory({ user })];
      const collectionPosts = [collectionPostFactory({ collection: collections[0] })];
      const queryBuilder = getQueryBuilderMock(collections, 'collection');
      const collectionPostQueryBuilder = getQueryBuilderMock(collectionPosts, 'collectionPost');

      jest.spyOn(collectionRepository, 'createQueryBuilder').mockReturnValue(queryBuilder);
      jest.spyOn(collectionPostRepository, 'createQueryBuilder').mockReturnValue(collectionPostQueryBuilder);

      const pageOptions = Object.assign(new PageOptionsDto<Collection>(), {
        page: 1,
        take: 10,
        order: Order.ASC,
        orderBy: null,
        search: null,
      });

      const result = await service.getCollectionsWithPostsByUserPaginated(user, pageOptions);

      expect(result.data.length).toBe(1);
      expect(result.meta.itemCount).toBe(1);
    });
  });

  describe('getPublishedCollectionsWithPostsByUserIdPaginated', () => {
    it('should return paginated published collections with posts for user id', async () => {
      const user = userFactory();
      const collections = [collectionFactory({ user, publishedAt: new Date() })];
      const collectionPosts = [collectionPostFactory({ collection: collections[0] })];
      const queryBuilder = getQueryBuilderMock(collections, 'collection');

      jest.spyOn(collectionRepository, 'createQueryBuilder').mockReturnValue(queryBuilder);
      jest.spyOn(collectionPostRepository, 'createQueryBuilder').mockReturnValue({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(collectionPosts),
      } as any);

      const pageOptions = Object.assign(new PageOptionsDto<Collection>(), {
        page: 1,
        take: 10,
        order: Order.ASC,
        orderBy: null,
        search: null,
        tags: [],
      });

      const result = await service.getCollectionsWithPostsByUserIdPaginated(user.id, pageOptions);

      expect(result.data.length).toBe(1);
      expect(result.meta.itemCount).toBe(1);
    });
  });

  describe('updateCollectionSeenCount', () => {
    it('should increment collection seen count', async () => {
      const collection = collectionFactory({ seenCount: 0, publishedAt: new Date() });
      const updatedCollection = { ...collection, seenCount: 1 };
      const queryBuilder = getQueryBuilderMock([], 'collectionPost');

      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(collection);
      jest.spyOn(collectionRepository, 'save').mockResolvedValueOnce(updatedCollection);
      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce({ ...updatedCollection, user: userFactory() });
      jest.spyOn(collectionPostRepository, 'createQueryBuilder').mockReturnValue(queryBuilder);

      const result = await service.updateCollectionSeenCount(collection.id);

      expect(result.seenCount).toBe(1);
    });
  });

  describe('updateCollectionUpvotes', () => {
    it('should increment collection upvotes', async () => {
      const collection = collectionFactory({ upvotes: 0, publishedAt: new Date() });
      const updatedCollection = { ...collection, upvotes: 1 };
      const queryBuilder = getQueryBuilderMock([], 'collectionPost');

      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(collection);
      jest.spyOn(collectionRepository, 'save').mockResolvedValueOnce(updatedCollection);
      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce({ ...updatedCollection, user: userFactory() });
      jest.spyOn(collectionPostRepository, 'createQueryBuilder').mockReturnValue(queryBuilder);

      const result = await service.updateCollectionUpvotes(collection.id);

      expect(result.upvotes).toBe(1);
    });
  });

  describe('publishCollection', () => {
    it('should publish a collection', async () => {
      const user = userFactory();
      const collection = collectionFactory({ user, publishedAt: null });
      const publishedCollection = { ...collection, publishedAt: new Date() };
      const queryBuilder = getQueryBuilderMock([], 'collectionPost');

      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(collection);
      jest.spyOn(collectionRepository, 'save').mockResolvedValueOnce(publishedCollection);
      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce({ ...publishedCollection, user });
      jest.spyOn(collectionPostRepository, 'createQueryBuilder').mockReturnValue(queryBuilder);

      const result = await service.publishCollection(collection.id, user);

      expect(result.publishedAt).toBeDefined();
    });

    it('should throw NotFoundException when collection not found', async () => {
      const user = userFactory();
      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(null);

      await expect(service.publishCollection('non-existent-id', user)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getCollectionWithPostsByIdByUser', () => {
    it('should throw NotFoundException when collection not found', async () => {
      const user = userFactory();
      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(null);

      await expect(service.getCollectionWithPostsByIdByUser(user, 'non-existent-id')).rejects.toThrow(NotFoundException);
    });

    it('should return collection with posts when found', async () => {
      const user = userFactory();
      const collection = collectionFactory({ user });
      const collectionPosts = [collectionPostFactory({ collection })];
      const queryBuilder = getQueryBuilderMock(collectionPosts, 'collectionPost');

      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(collection);
      jest.spyOn(collectionPostRepository, 'createQueryBuilder').mockReturnValue(queryBuilder);

      const result = await service.getCollectionWithPostsByIdByUser(user, collection.id);

      expect(result).toEqual({
        ...collection,
        collectionPosts,
      });
      expect(collectionRepository.findOne).toHaveBeenCalledWith({
        where: {
          id: collection.id,
          user: {
            id: user.id,
          },
        },
        relations: {
          user: true,
        },
      });
    });
  });

  describe('addPostToCollection', () => {
    it('should throw NotFoundException when collection not found', async () => {
      const user = userFactory();
      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(null);
      jest.spyOn(mockPostService, 'findPostWithUserRelationsByPostIdAndUserId').mockResolvedValueOnce(postFactory());

      await expect(service.addPostToCollection(user, 'non-existent-id', 'post-1')).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when post not found', async () => {
      const user = userFactory();
      const collection = collectionFactory({ user });

      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(collection);
      jest.spyOn(mockPostService, 'findPostWithUserRelationsByPostIdAndUserId').mockResolvedValueOnce(null);

      await expect(service.addPostToCollection(user, collection.id, 'non-existent-id')).rejects.toThrow(NotFoundException);
    });

    it('should add post to collection with correct order', async () => {
      const user = userFactory();
      const collection = collectionFactory({ user });
      const post = postFactory();
      const existingCount = 5;
      const collectionPost = collectionPostFactory({ collection, post, order: existingCount });

      jest.spyOn(collectionRepository, 'findOne').mockResolvedValueOnce(collection);
      jest.spyOn(mockPostService, 'findPostWithUserRelationsByPostIdAndUserId').mockResolvedValueOnce(post);
      jest.spyOn(collectionPostRepository, 'count').mockResolvedValueOnce(existingCount);
      jest.spyOn(collectionPostRepository, 'save').mockResolvedValueOnce(collectionPost);

      const result = await service.addPostToCollection(user, collection.id, post.id);

      expect(result).toBeUndefined();
      expect(collectionPostRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          collection: expect.any(Object),
          post: expect.any(Object),
          order: existingCount,
        }),
      );
    });
  });
});
