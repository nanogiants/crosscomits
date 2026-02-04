import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';

import { userFactory } from '../__test__/utils/factories/entities/user.factory';
import { S3Service } from '../aws/s3/s3.service';
import { CollectionService } from '../collection/collection.service';
import { ImageService } from '../image/image.service';
import { ImageFilePayload } from '../utils/image';

import { CreateUserDto } from './dtos/request/CreateUser.dto';
import { UpdateUserRequestDto } from './dtos/request/UpdateUser.dto';
import { User } from './entities/user.entity';
import { UserService } from './user.service';
import { UserTransformer } from './user.transformer';

jest.mock('bcrypt');

// Mock CollectionService to avoid circular dependencies
jest.mock('../collection/collection.service', () => ({
  CollectionService: jest.fn().mockImplementation(() => ({
    findCollectionsByUserIdPaginated: jest.fn(),
    findCollectionsByUserId: jest.fn(),
  })),
}));

const mockCollectionService = {
  findCollectionsByUserIdPaginated: jest.fn(),
  findCollectionsByUserId: jest.fn(),
};

describe('UserService', () => {
  let service: UserService;
  let repo: Repository<User>;
  let imageService: ImageService;

  beforeEach(async () => {
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed123');
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: getRepositoryToken(User), useClass: Repository },
        {
          provide: CollectionService,
          useValue: mockCollectionService,
        },
        { provide: ImageService, useValue: { uploadImage: jest.fn() } },
        { provide: S3Service, useValue: {} },
        { provide: UserTransformer, useValue: { transformUserEntityToUserReponseDto: jest.fn().mockImplementation(user => user) } },
      ],
    }).compile();
    service = module.get<UserService>(UserService);
    repo = module.get(getRepositoryToken(User));
    imageService = module.get(ImageService);
  });

  describe('findAll', () => {
    it('should find all users', async () => {
      const user = userFactory({
        id: '123',
        email: 'test@test.de',
        password: '123',
        createdAt: new Date(),
        updatedAt: new Date(),
        firstname: 'John',
        lastname: 'Doe',
        emailPublic: true,

        roles: ['mediator'],
      });
      jest.spyOn(repo, 'find').mockImplementationOnce(() => Promise.resolve([user]));

      expect(await service.findAll()).toEqual([user]);
    });
  });
  describe('findOne', () => {
    it('should find a user', async () => {
      const user = userFactory({
        id: '123',
        email: 'test@test.de',
        password: '123',
        createdAt: new Date(),
        updatedAt: new Date(),
        firstname: 'John',
        lastname: 'Doe',
        emailPublic: true,

        roles: ['mediator'],
      });
      jest.spyOn(repo, 'findOne').mockImplementationOnce(() => Promise.resolve(user));
      expect(await service.findOneById(user.id)).toEqual(user);
    });
  });
  describe('remove', () => {
    it('should remove a user', async () => {
      const user = userFactory({
        id: '123',
        email: 'test@test.de',
        password: '123',
        createdAt: new Date(),
        updatedAt: new Date(),
        firstname: 'John',
        lastname: 'Doe',
        emailPublic: true,

        roles: ['mediator'],
      });
      jest.spyOn(repo, 'delete').mockImplementationOnce(() => Promise.resolve({ raw: [], affected: 1 }));
      expect(await service.remove(user.id)).toEqual({ raw: [], affected: 1 });
    });
  });
  describe('create', () => {
    it('should create a user', async () => {
      const payload: CreateUserDto = {
        email: 'test@test.de',
        password: '123',
        firstname: 'John',
        lastname: 'Doe',
        roles: ['mediator'],
      };
      const saveSpy = jest.spyOn(repo, 'save').mockImplementationOnce((v: User) => Promise.resolve({ ...v, id: '123' }));
      // bcrypt.hash is already mocked globally
      const result = await service.create(payload);
      expect(saveSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          email: payload.email,
          password: 'hashed123',
          firstname: payload.firstname,
          lastname: payload.lastname,
          roles: payload.roles,
        }),
      );
      expect(result.id).toBe('123');
    });
  });
  describe('update', () => {
    describe('given user exists', () => {
      it('should update a user', async () => {
        const user = userFactory({
          id: '123',
          email: 'test@test.de',
          password: '123',
          createdAt: new Date(),
          updatedAt: new Date(),
          firstname: 'John',
          lastname: 'Doe',
          emailPublic: true,

          roles: ['mediator'],
        });
        const updatePayload: UpdateUserRequestDto = {
          email: 'test2@test.de',
          firstname: 'John',
          lastname: 'Doe',
          description: '',
          phone: '',
          job: '',
          emailPublic: true,
        };
        const updatedUser: User = { ...user, ...updatePayload };
        jest.spyOn(repo, 'findOneBy').mockImplementationOnce(() => Promise.resolve(user));
        const saveSpy = jest.spyOn(repo, 'save').mockImplementationOnce((v: User) => Promise.resolve(v));
        await service.update(user.id, updatePayload, {} as ImageFilePayload);
        expect(saveSpy).toHaveBeenCalledWith(updatedUser);
      });
      it('should update a user with imagefile', async () => {
        const user = userFactory({
          id: '123',
          email: 'test@test.de',
          password: '123',
          createdAt: new Date(),
          updatedAt: new Date(),
          firstname: 'John',
          lastname: 'Doe',
          emailPublic: true,

          roles: ['mediator'],
        });
        const updatePayload: UpdateUserRequestDto = {
          email: 'test@test.de',
          firstname: 'John',
          lastname: 'Doe',
          description: '',
          phone: '',
          job: '',
          emailPublic: true,
        };
        const imageMock = 'image-url';
        jest.spyOn(repo, 'findOneBy').mockImplementationOnce(() => Promise.resolve(user));
        jest.spyOn(imageService, 'uploadImage').mockResolvedValue(imageMock);
        const saveSpy = jest.spyOn(repo, 'save').mockImplementationOnce((v: User) => Promise.resolve(v));
        await service.update(user.id, updatePayload, { imagefile: 'file' } as unknown as ImageFilePayload);
        expect(saveSpy).toHaveBeenCalledWith(expect.objectContaining({ img: imageMock }));
      });
    });
    describe('given user does not exist', () => {
      it('should throw error', async () => {
        expect.assertions(1);
        const user = userFactory({
          id: '123',
        });
        const updatePayload: UpdateUserRequestDto = {
          email: '',
          firstname: '',
          lastname: '',
          description: '',
          phone: '',
          job: '',
          emailPublic: true,
        };
        jest.spyOn(repo, 'findOneBy').mockImplementationOnce(() => Promise.resolve(null));

        try {
          await service.update(user.id, updatePayload, {} as ImageFilePayload);
        } catch (error) {
          expect(error).toBeInstanceOf(NotFoundException);
        }
      });
    });
  });

  describe('findOneByEmail', () => {
    it('should find a user by email', async () => {
      const user: User = {
        id: '123',
        email: 'test@test.de',
        password: '123',
        createdAt: new Date(),
        updatedAt: new Date(),
        firstname: 'John',
        lastname: 'Doe',
        emailPublic: true,
        description: '',
        phone: '',
        job: '',
        roles: ['mediator'],
        img: null,
        collections: [],
        posts: [],
        h5pIds: [],
        type: '',
        name: '',
      };
      jest.spyOn(repo, 'findOne').mockImplementationOnce(() => Promise.resolve(user));
      expect(await service.findOneByEmail(user.email)).toEqual(user);
    });
  });

  describe('getMediatorById', () => {
    it('should return a mediator by id', async () => {
      const user: User = {
        id: '123',
        email: 'test@test.de',
        password: '123',
        createdAt: new Date(),
        updatedAt: new Date(),
        firstname: 'John',
        lastname: 'Doe',
        emailPublic: true,
        description: '',
        phone: '',
        job: '',
        roles: ['mediator'],
        img: null,
        collections: [],
        posts: [],
        h5pIds: [],
        type: '',
        name: '',
      };
      jest.spyOn(repo, 'findOne').mockImplementationOnce(() => Promise.resolve(user));
      const result = await service.getMediatorById(user.id);
      expect(result).toEqual(user);
    });

    it('should throw NotFoundException when user is not a mediator', async () => {
      const user: User = {
        id: '123',
        email: 'test@test.de',
        password: '123',
        createdAt: new Date(),
        updatedAt: new Date(),
        firstname: 'John',
        lastname: 'Doe',
        emailPublic: true,
        description: '',
        phone: '',
        job: '',
        roles: ['admin'],
        img: null,
        collections: [],
        posts: [],
        h5pIds: [],
        type: '',
        name: '',
      };
      jest.spyOn(repo, 'findOne').mockImplementationOnce(() => Promise.resolve(user));
      await expect(service.getMediatorById(user.id)).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException when user not found', async () => {
      jest.spyOn(repo, 'findOne').mockImplementationOnce(() => Promise.resolve(null));
      await expect(service.getMediatorById('123')).rejects.toThrow(NotFoundException);
    });
  });

  describe('listS3Entries', () => {
    it('should return S3 objects', async () => {
      const mockObjects = [{ key: 'file1.jpg' }, { key: 'file2.jpg' }];
      const s3ServiceMock = { getAllObjects: jest.fn().mockResolvedValue(mockObjects) };

      // Create a new service instance with the mock
      const testService = new UserService(
        repo,
        mockCollectionService as any,
        imageService,
        s3ServiceMock as any,
        { transformUserEntityToUserReponseDto: jest.fn().mockImplementation(user => user) } as any,
      );

      const result = await testService.listS3Entries();

      expect(s3ServiceMock.getAllObjects).toHaveBeenCalled();
      expect(result).toEqual(mockObjects);
    });
  });
});
