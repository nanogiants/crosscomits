import { Test, TestingModule } from '@nestjs/testing';

import { S3Service } from '../aws/s3/s3.service';
import { ConfigService } from '../config/config.service';

import { ImageService } from './image.service';

jest.mock('uuid', () => ({ v4: jest.fn(() => 'mock-uuid') }));

describe('ImageService', () => {
  let service: ImageService;
  let s3Service: jest.Mocked<S3Service>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ImageService,
        {
          provide: S3Service,
          useValue: {
            getAllObjects: jest.fn(),
            uploadFile: jest.fn(),
            createPublicUrl: jest.fn(),
            deleteFile: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ImageService>(ImageService);
    s3Service = module.get(S3Service);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('listS3Entries', () => {
    it('should call s3Service.getAllObjects', async () => {
      const mockS3Result = { Contents: [], $metadata: { httpStatusCode: 200 } };
      s3Service.getAllObjects.mockResolvedValue(mockS3Result);
      const result = await service.listS3Entries();
      expect(s3Service.getAllObjects).toHaveBeenCalled();
      expect(result).toBe(mockS3Result);
    });
  });

  describe('uploadImage', () => {
    it('should upload file to private directory and return file path', async () => {
      const file = { buffer: Buffer.from('test') } as Express.Multer.File;
      (s3Service.uploadFile as jest.Mock).mockResolvedValue(undefined);
      const result = await service.uploadImage(file);
      expect(s3Service.uploadFile).toHaveBeenCalledWith({
        name: 'images/mock-uuid.png',
        file: file.buffer,
      });
      expect(result).toBe('images/mock-uuid.png');
    });
  });

  describe('uploadPublicWysiwygImage', () => {
    it('should upload file to public directory and return public url', async () => {
      const file = { buffer: Buffer.from('test') } as Express.Multer.File;
      (s3Service.uploadFile as jest.Mock).mockResolvedValue(undefined);
      (s3Service.createPublicUrl as jest.Mock).mockReturnValue('public-url');
      const result = await service.uploadPublicWysiwygImage(file);
      expect(s3Service.uploadFile).toHaveBeenCalledWith({
        name: 'wysiwyg/images/mock-uuid.png',
        file: file.buffer,
      });
      expect(s3Service.createPublicUrl).toHaveBeenCalledWith('wysiwyg/images/mock-uuid.png');
      expect(result).toBe('public-url');
    });
  });

  describe('bufferToBase64', () => {
    it('should convert buffer to base64 string', () => {
      const buffer = Buffer.from('hello');
      const result = service.bufferToBase64(buffer);
      expect(result).toBe(buffer.toString('base64'));
    });
  });

  describe('deleteImage', () => {
    it('should call s3Service.deleteFile with imageName', async () => {
      (s3Service.deleteFile as jest.Mock).mockResolvedValue('deleted');
      const result = await service.deleteImage('img.png');
      expect(s3Service.deleteFile).toHaveBeenCalledWith({ name: 'img.png' });
      expect(result).toBe('deleted');
    });
  });
});
