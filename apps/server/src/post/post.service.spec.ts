import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { In, IsNull, Not } from 'typeorm';

import { postFactory } from '../__test__/utils/factories/entities/post.factory';
import { tagFactory } from '../__test__/utils/factories/entities/tag.factory';
import { userFactory } from '../__test__/utils/factories/entities/user.factory';
import { multerFileFactory } from '../__test__/utils/factories/multerfile';
import { S3Service } from '../aws/s3/s3.service';
import { CollectionPost } from '../collection/entities/collectionPost.entity';
import { EmailService } from '../email/email.service';
import { ImageService } from '../image/image.service';
import { NotificationService } from '../notification/notification.service';
import { Order } from '../shared/dtos/request/PageOptions.dto';
import { TagService } from '../tag/tag.service';
import { UserService } from '../user/user.service';

import { CreatePostDto } from './dtos/request/CreatePost.dto';
import { ArticleContent, Post } from './entities/post.entity';
import { PostService } from './post.service';
import { PostTransformer } from './post.transformer';

describe('PostService', () => {
  let service: PostService;

  const createQueryBuilderMock = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orWhere: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    getCount: jest.fn().mockResolvedValue(1),
    getMany: jest.fn().mockResolvedValue([postFactory()]),
    alias: 'post',
  };

  const mockPostRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue(createQueryBuilderMock),
  };

  const mockCollectionPostRepository = {
    delete: jest.fn(),
  };

  const mockImageService = {
    uploadImage: jest.fn(),
    deleteImage: jest.fn(),
  };

  const mockS3Service = {
    upload: jest.fn(),
  };

  const mockTagService = {
    findByIds: jest.fn(),
  };

  const mockPostTransformer = {
    transformPostEntityToPostReponseDto: jest.fn().mockImplementation(post => post),
  };

  const mockEmailService = {};

  const mockNotificationService = {
    create: jest.fn(),
  };

  const mockUserService = {
    findById: jest.fn(),
    findUsersByRoles: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostService,
        {
          provide: getRepositoryToken(Post),
          useValue: mockPostRepository,
        },
        {
          provide: getRepositoryToken(CollectionPost),
          useValue: mockCollectionPostRepository,
        },
        {
          provide: ImageService,
          useValue: mockImageService,
        },
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
        {
          provide: TagService,
          useValue: mockTagService,
        },
        {
          provide: PostTransformer,
          useValue: mockPostTransformer,
        },
        {
          provide: EmailService,
          useValue: mockEmailService,
        },
        {
          provide: NotificationService,
          useValue: mockNotificationService,
        },
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    service = module.get<PostService>(PostService);

    jest.clearAllMocks();
  });

  describe('createPost', () => {
    const mockUser = userFactory();
    const mockTags = [tagFactory({ id: 'tag-1' }), tagFactory({ id: 'tag-2' })];
    const mockCreatePostDto: CreatePostDto = {
      title: 'Test Post',
      subheader: 'Test Subheader',
      content: [{ type: 'text', value: { text: ['Test Content'] } }],
      downloadable: false,
      type: 'article',
      tags: mockTags.map(tag => tag.id),
    };

    it('should create post without image', async () => {
      const savedPost = postFactory({
        id: 'post-1',
        title: mockCreatePostDto.title,
        subheader: mockCreatePostDto.subheader,
        content: [{ type: 'text', value: { text: ['Test Content'] } }] as ArticleContent[],
        downloadable: mockCreatePostDto.downloadable,
        tags: mockTags,
        user: mockUser,
      });
      const foundPost = postFactory({ ...savedPost });

      mockPostRepository.save.mockResolvedValue(savedPost);
      mockPostRepository.findOne.mockResolvedValue(foundPost);

      const result = await service.createPost(mockUser, mockCreatePostDto, {});

      expect(result).toEqual(foundPost);
      expect(mockImageService.uploadImage).not.toHaveBeenCalled();
    });

    it('should create post with image', async () => {
      const mockImage = 'new-image';
      const mockFile = multerFileFactory({ filename: 'test.jpg' });
      const savedPost = postFactory({
        id: 'post-1',
        title: mockCreatePostDto.title,
        subheader: mockCreatePostDto.subheader,
        content: [{ type: 'text', value: { text: ['Test Content'] } }] as ArticleContent[],
        downloadable: mockCreatePostDto.downloadable,
        image: mockImage,
        tags: mockTags,
        user: mockUser,
      });
      const foundPost = postFactory({ ...savedPost });

      mockImageService.uploadImage.mockResolvedValue(mockImage);
      mockPostRepository.save.mockResolvedValue(savedPost);
      mockPostRepository.findOne.mockResolvedValue(foundPost);

      const result = await service.createPost(mockUser, mockCreatePostDto, { imagefile: mockFile });

      expect(result).toEqual(foundPost);
      expect(mockImageService.uploadImage).toHaveBeenCalledWith(mockFile);
    });
  });

  describe('updatePost', () => {
    const mockUser = userFactory();
    const mockTags = [tagFactory({ id: 'tag-1', name: 'tag1' })];
    const mockUpdatePostDto = {
      title: 'Updated Post',
      subheader: 'Updated Subheader',
      content: [{ type: 'text', value: { text: ['Updated Content'] } }] as ArticleContent[],
      downloadable: true,
      tags: mockTags,
    };

    it('should throw NotFoundException if post does not exist', async () => {
      mockPostRepository.findOne.mockResolvedValue(null);
      await expect(service.updatePost('1', mockUser, mockUpdatePostDto, {})).rejects.toThrow(NotFoundException);
    });

    it('should update post with new image and tags', async () => {
      const oldPost = postFactory({ id: 'post-1', image: 'old-image', user: mockUser });
      const mockImage = 'new-image';
      const mockFile = multerFileFactory({ filename: 'test.jpg' });

      mockPostRepository.findOne.mockResolvedValue(oldPost);
      mockImageService.uploadImage.mockResolvedValue(mockImage);
      mockTagService.findByIds.mockResolvedValue(mockTags);
      mockPostRepository.save.mockImplementation(post => ({
        ...post,
        image: mockImage,
      }));

      const result = await service.updatePost('1', mockUser, mockUpdatePostDto, { imagefile: mockFile });

      expect(result.image).toEqual(mockImage);
      expect(result.tags).toEqual(mockTags);
      expect(mockImageService.deleteImage).toHaveBeenCalledWith('old-image');
    });
  });

  describe('deletePost', () => {
    const mockUser = userFactory();

    it('should throw NotFoundException if post does not exist', async () => {
      mockPostRepository.findOne.mockResolvedValue(null);
      await expect(service.deletePost('1', mockUser)).rejects.toThrow(NotFoundException);
    });

    it('should delete post and related data', async () => {
      const mockPost = postFactory({ id: 'post-1', image: 'image-1', user: mockUser });
      mockPostRepository.findOne.mockResolvedValue(mockPost);

      await service.deletePost('1', mockUser);

      expect(mockCollectionPostRepository.delete).toHaveBeenCalled();
      expect(mockPostRepository.remove).toHaveBeenCalledWith(mockPost);
      expect(mockImageService.deleteImage).toHaveBeenCalledWith(mockPost.image);
    });
  });

  describe('getPostByIdByUser', () => {
    const mockUser = userFactory();

    it('should throw NotFoundException if post does not exist', async () => {
      mockPostRepository.findOne.mockResolvedValue(null);
      await expect(service.getPostByIdByUser(mockUser, 'post-1')).rejects.toThrow(NotFoundException);
    });

    it('should return post when found for correct user', async () => {
      const mockPost = postFactory({ id: 'post-1', user: mockUser });
      mockPostRepository.findOne.mockResolvedValue(mockPost);

      const result = await service.getPostByIdByUser(mockUser, 'post-1');

      expect(result).toEqual(mockPost);
      expect(mockPostRepository.findOne).toHaveBeenCalledWith({
        where: {
          id: 'post-1',
          user: {
            id: mockUser.id,
          },
        },
        relations: {
          user: true,
        },
      });
    });
  });

  describe('getPostsByUserAndIds', () => {
    const mockUser = userFactory();

    it('should return posts in the same order as provided postIds', async () => {
      const mockPosts = [
        postFactory({ id: 'post-1', user: mockUser }),
        postFactory({ id: 'post-2', user: mockUser }),
        postFactory({ id: 'post-3', user: mockUser }),
      ];

      mockPostRepository.find.mockResolvedValue(mockPosts);

      // Request posts in different order
      const requestedOrder = ['post-2', 'post-1', 'post-3'];
      const result = await service.getPostsByUserAndIds(mockUser, requestedOrder);

      // Verify posts are returned in requested order
      expect(result.map(post => post?.id)).toEqual(requestedOrder);
      expect(mockPostRepository.find).toHaveBeenCalledWith({
        where: {
          id: In(requestedOrder),
          user: {
            id: mockUser.id,
          },
        },
        relations: {
          user: true,
        },
      });
    });

    it('should handle non-existent posts by returning undefined for those positions', async () => {
      const mockPosts = [postFactory({ id: 'post-1', user: mockUser }), postFactory({ id: 'post-3', user: mockUser })];

      mockPostRepository.find.mockResolvedValue(mockPosts);

      // Request including a non-existent post
      const requestedOrder = ['post-1', 'post-2', 'post-3'];
      const result = await service.getPostsByUserAndIds(mockUser, requestedOrder);

      // Verify non-existent post is undefined in result
      expect(result.map(post => post?.id)).toEqual(['post-1', undefined, 'post-3']);
    });
  });

  describe('getPublishedPostById', () => {
    it('should throw NotFoundException if post does not exist', async () => {
      mockPostRepository.findOne.mockResolvedValue(null);
      await expect(service.getPublishedPostById('1')).rejects.toThrow(NotFoundException);
    });

    it('should return published post', async () => {
      const mockPost = postFactory({
        id: 'post-1',
        publishedAt: new Date(),
      });
      mockPostRepository.findOne.mockResolvedValue(mockPost);

      const result = await service.getPublishedPostById('1');

      expect(result).toEqual(mockPost);
      expect(mockPostRepository.findOne).toHaveBeenCalledWith({
        where: {
          id: '1',
          publishedAt: Not(IsNull()),
        },
        relations: {
          user: true,
        },
      });
    });
  });

  describe('updatePostSeenCount', () => {
    it('should throw NotFoundException if post does not exist', async () => {
      mockPostRepository.findOne.mockResolvedValue(null);
      await expect(service.updatePostSeenCount('1')).rejects.toThrow(NotFoundException);
    });

    it('should increment seen count by 1', async () => {
      const mockPost = postFactory({ id: 'post-1', seenCount: 5, publishedAt: new Date() });
      mockPostRepository.findOne.mockResolvedValue(mockPost);
      mockPostRepository.save.mockImplementation(post => post);

      const result = await service.updatePostSeenCount('1');

      expect(result.seenCount).toBe(6);
    });
  });

  describe('updatePostUpvotes', () => {
    it('should throw NotFoundException if post does not exist', async () => {
      mockPostRepository.findOne.mockResolvedValue(null);
      await expect(service.updatePostUpvotes('1')).rejects.toThrow(NotFoundException);
    });

    it('should increment upvotes by 1', async () => {
      const mockPost = postFactory({ id: 'post-1', upvotes: 5, publishedAt: new Date() });
      mockPostRepository.findOne.mockResolvedValue(mockPost);
      mockPostRepository.save.mockImplementation(post => post);

      const result = await service.updatePostUpvotes('1');

      expect(result.upvotes).toBe(6);
    });
  });

  describe('getPublishedPostsByUserIdPaginated', () => {
    const userId = 'user-1';
    const mockPageOptions = {
      page: 1,
      take: 10,
      skip: 0,
      order: Order.ASC,
      orderBy: 'createdAt' as keyof Post,
      search: null,
      tagIds: [] as string[],
    };

    it('should return paginated published posts', async () => {
      const mockPosts = [
        postFactory({
          id: 'post-1',
          publishedAt: new Date(),
          user: userFactory(),
        }),
      ];
      createQueryBuilderMock.getMany.mockResolvedValue(mockPosts);
      createQueryBuilderMock.getCount.mockResolvedValue(mockPosts.length);

      const result = await service.getPublishedPostsByUserIdPaginated(userId, mockPageOptions);

      expect(result.data).toEqual([
        expect.objectContaining({
          id: mockPosts[0].id,
          title: mockPosts[0].title,
          publishedAt: mockPosts[0].publishedAt,
          user: expect.objectContaining({ id: mockPosts[0].user.id }),
        }),
      ]);
      expect(result.meta.itemCount).toBe(1);
      expect(result.meta.page).toBe(mockPageOptions.page);
      expect(result.meta.take).toBe(mockPageOptions.take);

      // Verify query builder setup
      expect(createQueryBuilderMock.where).toHaveBeenCalledWith('user.id = :userId', { userId });
      expect(createQueryBuilderMock.andWhere).toHaveBeenCalledWith('post.publishedAt IS NOT NULL');
      expect(createQueryBuilderMock.take).toHaveBeenCalledWith(mockPageOptions.take);
      expect(createQueryBuilderMock.skip).toHaveBeenCalledWith(mockPageOptions.skip);
      expect(createQueryBuilderMock.addOrderBy).toHaveBeenCalledWith('post.createdAt', mockPageOptions.order);
    });

    it('should apply tag filtering when tagIds are provided', async () => {
      const tagIds = ['tag-1', 'tag-2'];
      const mockPageOptionsWithTags = { ...mockPageOptions, tagIds };

      const mockPosts = [
        postFactory({
          id: 'post-1',
          publishedAt: new Date(),
          user: userFactory(),
          tags: tagIds.map(id => tagFactory({ id })),
        }),
      ];
      createQueryBuilderMock.getMany.mockResolvedValue(mockPosts);
      createQueryBuilderMock.getCount.mockResolvedValue(mockPosts.length);

      const result = await service.getPublishedPostsByUserIdPaginated(userId, mockPageOptionsWithTags);

      expect(result.data).toEqual([
        expect.objectContaining({
          id: mockPosts[0].id,
          tags: expect.arrayContaining([expect.objectContaining({ id: tagIds[0] }), expect.objectContaining({ id: tagIds[1] })]),
        }),
      ]);
      expect(createQueryBuilderMock.andWhere).toHaveBeenCalledWith('tags.id IN (:...tagIds)', { tagIds });
    });

    it('should handle empty results', async () => {
      createQueryBuilderMock.getMany.mockResolvedValue([]);
      createQueryBuilderMock.getCount.mockResolvedValue(0);

      const result = await service.getPublishedPostsByUserIdPaginated(userId, mockPageOptions);

      expect(result.data).toEqual([]);
      expect(result.meta.itemCount).toBe(0);
    });
  });

  describe('getPublishedPostsPaginated', () => {
    const mockPageOptions = {
      page: 1,
      take: 10,
      skip: 0,
      order: Order.ASC,
      orderBy: 'createdAt' as keyof Post,
      search: null,
      tagIds: [] as string[],
    };

    it('should return paginated published posts', async () => {
      const mockPosts = [
        postFactory({
          id: 'post-1',
          publishedAt: new Date(),
          user: userFactory(),
        }),
      ];
      createQueryBuilderMock.getMany.mockResolvedValue(mockPosts);
      createQueryBuilderMock.getCount.mockResolvedValue(mockPosts.length);

      const result = await service.getPublishedPostsPaginated(mockPageOptions);

      expect(result.data).toEqual([
        expect.objectContaining({
          id: mockPosts[0].id,
          title: mockPosts[0].title,
          publishedAt: mockPosts[0].publishedAt,
          user: expect.objectContaining({ id: mockPosts[0].user.id }),
        }),
      ]);
      expect(result.meta.itemCount).toBe(1);
      expect(result.meta.page).toBe(mockPageOptions.page);
      expect(result.meta.take).toBe(mockPageOptions.take);

      // Verify query builder setup
      expect(createQueryBuilderMock.where).toHaveBeenCalledWith('post.publishedAt IS NOT NULL');
      expect(createQueryBuilderMock.take).toHaveBeenCalledWith(mockPageOptions.take);
      expect(createQueryBuilderMock.skip).toHaveBeenCalledWith(mockPageOptions.skip);
      expect(createQueryBuilderMock.addOrderBy).toHaveBeenCalledWith('post.createdAt', mockPageOptions.order);
    });

    it('should apply tag filtering when tagIds are provided', async () => {
      const tagIds = ['tag-1', 'tag-2'];
      const mockPageOptionsWithTags = { ...mockPageOptions, tagIds };

      const mockPosts = [
        postFactory({
          id: 'post-1',
          publishedAt: new Date(),
          user: userFactory(),
          tags: tagIds.map(id => tagFactory({ id })),
        }),
      ];
      createQueryBuilderMock.getMany.mockResolvedValue(mockPosts);
      createQueryBuilderMock.getCount.mockResolvedValue(mockPosts.length);

      const result = await service.getPublishedPostsPaginated(mockPageOptionsWithTags);

      expect(result.data).toEqual([
        expect.objectContaining({
          id: mockPosts[0].id,
          tags: expect.arrayContaining([expect.objectContaining({ id: tagIds[0] }), expect.objectContaining({ id: tagIds[1] })]),
        }),
      ]);
      expect(createQueryBuilderMock.andWhere).toHaveBeenCalledWith('tags.id IN (:...tagIds)', { tagIds });
    });

    it('should apply search filtering when search is provided', async () => {
      const search = 'test';
      const mockPageOptionsWithSearch = { ...mockPageOptions, search };

      const mockPosts = [
        postFactory({
          id: 'post-1',
          publishedAt: new Date(),
          title: 'Test Post',
          user: userFactory(),
        }),
      ];
      createQueryBuilderMock.getMany.mockResolvedValue(mockPosts);
      createQueryBuilderMock.getCount.mockResolvedValue(mockPosts.length);

      const result = await service.getPublishedPostsPaginated(mockPageOptionsWithSearch);

      expect(result.data).toEqual([
        expect.objectContaining({
          id: mockPosts[0].id,
          title: 'Test Post',
        }),
      ]);
      expect(createQueryBuilderMock.orWhere).toHaveBeenCalledWith('post.title LIKE :search', { search: '%test%' });
      expect(createQueryBuilderMock.orWhere).toHaveBeenCalledWith('post.subheader LIKE :search', { search: '%test%' });
    });

    it('should handle empty results', async () => {
      createQueryBuilderMock.getMany.mockResolvedValue([]);
      createQueryBuilderMock.getCount.mockResolvedValue(0);

      const result = await service.getPublishedPostsPaginated(mockPageOptions);

      expect(result.data).toEqual([]);
      expect(result.meta.itemCount).toBe(0);
      expect(result.meta.page).toBe(mockPageOptions.page);
      expect(result.meta.take).toBe(mockPageOptions.take);
    });
  });

  describe('getPublishedPostsByCollectionIdPaginated', () => {
    const collectionId = 'collection-1';
    const mockPageOptions = {
      page: 1,
      take: 10,
      skip: 0,
      order: Order.ASC,
      orderBy: 'createdAt' as keyof Post,
      search: null,
      tagIds: [] as string[],
    };

    it('should return paginated published posts for collection', async () => {
      const mockPosts = [
        postFactory({
          id: 'post-1',
          publishedAt: new Date(),
          user: userFactory(),
        }),
      ];
      createQueryBuilderMock.getMany.mockResolvedValue(mockPosts);
      createQueryBuilderMock.getCount.mockResolvedValue(mockPosts.length);

      const result = await service.getPublishedPostsByCollectionIdPaginated(collectionId, mockPageOptions);

      expect(result.data).toEqual([
        expect.objectContaining({
          id: mockPosts[0].id,
          title: mockPosts[0].title,
          publishedAt: mockPosts[0].publishedAt,
          user: expect.objectContaining({ id: mockPosts[0].user.id }),
        }),
      ]);
      expect(result.meta.itemCount).toBe(1);
      expect(result.meta.page).toBe(mockPageOptions.page);
      expect(result.meta.take).toBe(mockPageOptions.take);

      // Verify query builder setup including collection join and filters
      expect(createQueryBuilderMock.leftJoinAndSelect).toHaveBeenCalledWith('post.collections', 'collection');
      expect(createQueryBuilderMock.where).toHaveBeenCalledWith('collection.id = :collectionId', { collectionId });
      expect(createQueryBuilderMock.andWhere).toHaveBeenCalledWith('post.publishedAt IS NOT NULL');
      expect(createQueryBuilderMock.take).toHaveBeenCalledWith(mockPageOptions.take);
      expect(createQueryBuilderMock.skip).toHaveBeenCalledWith(mockPageOptions.skip);
      expect(createQueryBuilderMock.addOrderBy).toHaveBeenCalledWith('post.createdAt', mockPageOptions.order);
    });

    it('should apply tag filtering when tagIds are provided', async () => {
      const tagIds = ['tag-1', 'tag-2'];
      const mockPageOptionsWithTags = { ...mockPageOptions, tagIds };

      const mockPosts = [
        postFactory({
          id: 'post-1',
          publishedAt: new Date(),
          user: userFactory(),
          tags: tagIds.map(id => tagFactory({ id })),
        }),
      ];
      createQueryBuilderMock.getMany.mockResolvedValue(mockPosts);
      createQueryBuilderMock.getCount.mockResolvedValue(mockPosts.length);

      const result = await service.getPublishedPostsByCollectionIdPaginated(collectionId, mockPageOptionsWithTags);

      expect(result.data).toEqual([
        expect.objectContaining({
          id: mockPosts[0].id,
          tags: expect.arrayContaining([expect.objectContaining({ id: tagIds[0] }), expect.objectContaining({ id: tagIds[1] })]),
        }),
      ]);
      expect(createQueryBuilderMock.andWhere).toHaveBeenCalledWith('tags.id IN (:...tagIds)', { tagIds });
    });

    it('should apply search filtering when search is provided', async () => {
      const search = 'test';
      const mockPageOptionsWithSearch = { ...mockPageOptions, search };

      const mockPosts = [
        postFactory({
          id: 'post-1',
          publishedAt: new Date(),
          title: 'Test Post',
          user: userFactory(),
        }),
      ];
      createQueryBuilderMock.getMany.mockResolvedValue(mockPosts);
      createQueryBuilderMock.getCount.mockResolvedValue(mockPosts.length);

      const result = await service.getPublishedPostsByCollectionIdPaginated(collectionId, mockPageOptionsWithSearch);

      expect(result.data).toEqual([
        expect.objectContaining({
          id: mockPosts[0].id,
          title: 'Test Post',
        }),
      ]);
      expect(createQueryBuilderMock.orWhere).toHaveBeenCalledWith('post.title LIKE :search', { search: '%test%' });
      expect(createQueryBuilderMock.orWhere).toHaveBeenCalledWith('post.subheader LIKE :search', { search: '%test%' });
    });

    it('should handle empty results', async () => {
      createQueryBuilderMock.getMany.mockResolvedValue([]);
      createQueryBuilderMock.getCount.mockResolvedValue(0);

      const result = await service.getPublishedPostsByCollectionIdPaginated(collectionId, mockPageOptions);

      expect(result.data).toEqual([]);
      expect(result.meta.itemCount).toBe(0);
      expect(result.meta.page).toBe(mockPageOptions.page);
      expect(result.meta.take).toBe(mockPageOptions.take);
    });
  });

  describe('getAllPostsForModerationPaginated', () => {
    const mockUser = userFactory({ roles: ['moderator'] });
    const mockPageOptions = {
      page: 1,
      take: 10,
      skip: 0,
      order: Order.ASC,
      orderBy: null,
      search: null,
    };

    it('should throw UnauthorizedException if user is not a moderator', async () => {
      const nonModeratorUser = userFactory({ roles: ['admin'] });
      await expect(service.getAllPostsForModerationPaginated(nonModeratorUser, mockPageOptions)).rejects.toThrow();
    });

    it('should return paginated posts for moderation', async () => {
      const result = await service.getAllPostsForModerationPaginated(mockUser, mockPageOptions);

      expect(createQueryBuilderMock.leftJoinAndSelect).toHaveBeenCalledWith('post.user', 'user');
      expect(createQueryBuilderMock.leftJoinAndSelect).toHaveBeenCalledWith('post.tags', 'tags');
      expect(createQueryBuilderMock.where).toHaveBeenCalledWith('post.status = :status', { status: 'pending_moderation' });
      expect(result.data).toBeDefined();
      expect(result.meta).toBeDefined();
    });
  });

  describe('getPostsByMediatorPaginated', () => {
    const mockUser = userFactory();
    const mockPageOptions = {
      page: 1,
      take: 10,
      skip: 0,
      order: Order.ASC,
      orderBy: null,
      search: null,
    };

    it('should return paginated posts by mediator', async () => {
      const result = await service.getPostsByMediatorPaginated(mockUser, mockPageOptions);

      expect(createQueryBuilderMock.leftJoinAndSelect).toHaveBeenCalledWith('post.user', 'user');
      expect(createQueryBuilderMock.leftJoinAndSelect).toHaveBeenCalledWith('post.tags', 'tags');
      expect(createQueryBuilderMock.where).toHaveBeenCalledWith('user.id = :userId', { userId: mockUser.id });
      expect(result.data).toBeDefined();
      expect(result.meta).toBeDefined();
    });
  });

  describe('getPostForModeration', () => {
    it('should throw NotFoundException if post does not exist', async () => {
      mockPostRepository.findOne.mockResolvedValue(null);
      await expect(service.getPostForModeration('1')).rejects.toThrow(NotFoundException);
    });

    it('should return post for moderation', async () => {
      const mockPost = postFactory();
      mockPostRepository.findOne.mockResolvedValue(mockPost);

      const result = await service.getPostForModeration('1');

      expect(mockPostRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: { user: true },
      });
      expect(result).toEqual(mockPost);
    });
  });

  describe('requestPublish', () => {
    const mockUser = userFactory();

    it('should throw NotFoundException if post does not exist', async () => {
      mockPostRepository.findOne.mockResolvedValue(null);
      await expect(service.requestPublish('1', mockUser)).rejects.toThrow(NotFoundException);
    });

    it('should request publish for a post', async () => {
      const mockPost = postFactory({ user: mockUser, status: 'draft' });
      const mockModerators = [userFactory({ roles: ['moderator'] })];

      mockPostRepository.findOne.mockResolvedValue(mockPost);
      mockPostRepository.save.mockResolvedValue({ ...mockPost, status: 'pending_moderation' });
      mockUserService.findUsersByRoles.mockResolvedValue(mockModerators);
      mockNotificationService.create.mockResolvedValue({});

      const result = await service.requestPublish('1', mockUser);

      expect(result.status).toBe('pending_moderation');
      expect(mockPostRepository.save).toHaveBeenCalled();
      expect(mockUserService.findUsersByRoles).toHaveBeenCalledWith(['moderator', 'admin']);
    });
  });

  describe('approvePost', () => {
    it('should throw NotFoundException if post does not exist', async () => {
      mockPostRepository.findOne.mockResolvedValue(null);
      await expect(service.approvePost('1')).rejects.toThrow(NotFoundException);
    });

    it('should approve a post', async () => {
      const mockPost = postFactory({ status: 'pending_moderation' });
      mockPostRepository.findOne.mockResolvedValue(mockPost);
      mockPostRepository.save.mockResolvedValue({ ...mockPost, status: 'published', publishedAt: new Date() });

      const result = await service.approvePost('1');

      expect(result.status).toBe('published');
      expect(result.publishedAt).toBeDefined();
      expect(mockPostRepository.save).toHaveBeenCalled();
    });

    it('should throw error if post is not pending moderation', async () => {
      const mockPost = postFactory({ status: 'published' });
      mockPostRepository.findOne.mockResolvedValue(mockPost);

      await expect(service.approvePost('1')).rejects.toThrow('Not pending moderation');
    });
  });

  describe('rejectPost', () => {
    it('should throw NotFoundException if post does not exist', async () => {
      mockPostRepository.findOne.mockResolvedValue(null);
      await expect(service.rejectPost('1')).rejects.toThrow(NotFoundException);
    });

    it('should reject a post', async () => {
      const mockPost = postFactory({ status: 'pending_moderation' });
      mockPostRepository.findOne.mockResolvedValue(mockPost);
      mockPostRepository.save.mockResolvedValue({ ...mockPost, status: 'rejected' });

      const result = await service.rejectPost('1');

      expect(result.status).toBe('rejected');
      expect(mockPostRepository.save).toHaveBeenCalled();
    });

    it('should throw error if post is not pending moderation', async () => {
      const mockPost = postFactory({ status: 'published' });
      mockPostRepository.findOne.mockResolvedValue(mockPost);

      await expect(service.rejectPost('1')).rejects.toThrow('Not pending moderation');
    });
  });
});
