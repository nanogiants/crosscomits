import { Test, TestingModule } from '@nestjs/testing';

import { S3Service } from '../aws/s3/s3.service';

import { User } from './entities/user.entity';
import { UserTransformer } from './user.transformer';

describe('UserTransformer', () => {
  let transformer: UserTransformer;

  beforeEach(async () => {
    const mockS3Service = {
      createPresignedUrl: jest.fn().mockResolvedValue('https://mock-url.com/image.jpg'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserTransformer,
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
      ],
    }).compile();

    transformer = module.get<UserTransformer>(UserTransformer);
  });

  describe('transformUserEntityToUserReponseDto', () => {
    it('should transform a user entity correctly', async () => {
      // Arrange
      const user = new User();
      user.id = '123';
      user.email = 'test@example.com';
      user.createdAt = new Date();
      user.updatedAt = new Date();
      user.firstname = 'Test';
      user.lastname = 'User';
      user.emailPublic = false;
      user.description = 'desc';
      user.phone = '123';
      user.job = 'job';
      user.posts = [];
      user.collections = [];
      user.img = null;
      user.roles = [];

      // Act
      const result = await transformer.transformUserEntityToUserReponseDto(user);

      // Assert
      expect(result.id).toBe(user.id);
      expect(result.email).toBe(user.email);
      expect(result.createdAt).toBe(user.createdAt);
      expect(result.updatedAt).toBe(user.updatedAt);
      expect(result.firstname).toBe(user.firstname);
      expect(result.lastname).toBe(user.lastname);
      expect(result.emailPublic).toBe(user.emailPublic);
      expect(result.description).toBe(user.description);
      expect(result.phone).toBe(user.phone);
      expect(result.job).toBe(user.job);
      expect(result.postsCount).toBe(0);
      expect(result.collectionsCount).toBe(0);
      expect(result.img).toBeNull();
      expect(result.roles).toEqual([]);
    });
  });
});
