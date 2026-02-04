import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateTagDto } from './dtos/request/CreateTag.dto';
import { Tag } from './entities/tag.entity';
import { TagService } from './tag.service';

describe('TagService', () => {
  let service: TagService;
  let repository: Repository<Tag>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TagService,
        {
          provide: getRepositoryToken(Tag),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<TagService>(TagService);
    repository = module.get<Repository<Tag>>(getRepositoryToken(Tag));

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should return existing tag if it exists', async () => {
      const existingTag = { id: '1', name: 'test' };
      const createTagDto: CreateTagDto = { name: 'test' };

      mockRepository.findOne.mockResolvedValue(existingTag);

      const result = await service.create(createTagDto);

      expect(result).toEqual(existingTag);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { name: createTagDto.name },
      });
      expect(mockRepository.create).not.toHaveBeenCalled();
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should create and save new tag if it does not exist', async () => {
      const createTagDto: CreateTagDto = { name: 'test' };
      const newTag = { id: '1', name: 'test' };

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(newTag);
      mockRepository.save.mockResolvedValue(newTag);

      const result = await service.create(createTagDto);

      expect(result).toEqual(newTag);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { name: createTagDto.name },
      });
      expect(mockRepository.create).toHaveBeenCalledWith(createTagDto);
      expect(mockRepository.save).toHaveBeenCalledWith(newTag);
    });
  });

  describe('findAll', () => {
    it('should return array of tags', async () => {
      const tags = [
        { id: '1', name: 'test1' },
        { id: '2', name: 'test2' },
      ];
      mockRepository.find.mockResolvedValue(tags);

      const result = await service.findAll();

      expect(result).toEqual(tags);
      expect(mockRepository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a tag if found', async () => {
      const tag = { id: '1', name: 'test' };
      mockRepository.findOne.mockResolvedValue(tag);

      const result = await service.findOne('1');

      expect(result).toEqual(tag);
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
    });

    it('should throw NotFoundException if tag not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
    });
  });

  describe('findByIds', () => {
    it('should return empty array if no ids provided', async () => {
      const result = await service.findByIds([]);

      expect(result).toEqual([]);
      expect(mockRepository.find).not.toHaveBeenCalled();
    });

    it('should return array of tags for provided ids', async () => {
      const tags = [
        { id: '1', name: 'test1' },
        { id: '2', name: 'test2' },
      ];
      const ids = ['1', '2'];
      mockRepository.find.mockResolvedValue(tags);

      const result = await service.findByIds(ids);

      expect(result).toEqual(tags);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { id: expect.any(Object) },
      });
    });
  });

  describe('remove', () => {
    it('should remove tag if it exists', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 1 });

      await service.remove('1');

      expect(mockRepository.delete).toHaveBeenCalledWith('1');
    });

    it('should throw NotFoundException if tag does not exist', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 0 });

      await expect(service.remove('1')).rejects.toThrow(NotFoundException);
      expect(mockRepository.delete).toHaveBeenCalledWith('1');
    });
  });

  describe('findByName', () => {
    it('should return tag if found', async () => {
      const tag = { id: '1', name: 'test' };
      mockRepository.findOne.mockResolvedValue(tag);

      const result = await service.findByName('test');

      expect(result).toEqual(tag);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { name: 'test' },
      });
    });

    it('should return null if tag not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.findByName('test');

      expect(result).toBeNull();
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { name: 'test' },
      });
    });
  });
});
