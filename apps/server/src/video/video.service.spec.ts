import { Test, TestingModule } from '@nestjs/testing';
import fs from 'fs';

import { multerFileFactory } from '../__test__/utils/factories/multerfile';
import { S3Service } from '../aws/s3/s3.service';
import { ConfigModule } from '../config/config.module';

import { VideoService } from './video.service';

jest.mock('fluent-ffmpeg', () => {
  return jest.fn().mockImplementation(() => {
    return {
      videoCodec: jest.fn().mockReturnThis(),
      audioCodec: jest.fn().mockReturnThis(),
      audioBitrate: jest.fn().mockReturnThis(),
      size: jest.fn().mockReturnThis(),
      videoBitrate: jest.fn().mockReturnThis(),
      outputOptions: jest.fn().mockReturnThis(),
    };
  });
});

describe('VideoService', () => {
  let service: VideoService;
  let s3Service: S3Service;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule],
      providers: [
        VideoService,

        {
          provide: S3Service,
          useValue: {
            uploadFile: jest.fn(),
            deleteFile: jest.fn(),
            createPresignedUrl: jest.fn(),
            deleteDirectory: jest.fn(),
            getAllObjects: jest.fn(),
          },
        },
      ],
    }).compile();
    service = module.get<VideoService>(VideoService);
    s3Service = module.get<S3Service>(S3Service);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('listS3Entries', () => {
    it('should return S3 objects', async () => {
      const mockObjects = [{ key: 'video1.mp4' }, { key: 'video2.mp4' }];
      (s3Service.getAllObjects as jest.Mock).mockResolvedValue(mockObjects);

      const result = await service.listS3Entries();

      expect(s3Service.getAllObjects).toHaveBeenCalled();
      expect(result).toEqual(mockObjects);
    });
  });
  describe('uploadUnprocessedVideo', () => {
    it('should upload video', async () => {
      const file = multerFileFactory({
        buffer: Buffer.from('test'),
      });
      await service.uploadUnprocessedVideo(file);
      expect(s3Service.uploadFile).toHaveBeenCalledWith({
        name: expect.stringMatching(/^unprocessed-videos\/.*\.mp4$/),
        file: file.buffer,
      });
    });
  });
  describe('deleteUnprocessedVideo', () => {
    it('should delete video', async () => {
      await service.deleteUnprocessedVideo('test');
      expect(s3Service.deleteFile).toHaveBeenCalledWith({
        name: 'unprocessed-videos/test.mp4',
      });
    });
  });
  describe('createPresignedUrlForUnprocessed', () => {
    it('should create presigned url', async () => {
      await service.createPresignedUrlForUnprocessed('test');
      expect(s3Service.createPresignedUrl).toHaveBeenCalledWith('unprocessed-videos/test.mp4');
    });
  });
  describe('createPresignedUrlForProcessed', () => {
    it('should create presigned url', async () => {
      await service.createPresignedUrlForProcessed('test');
      expect(s3Service.createPresignedUrl).toHaveBeenCalledWith('videos/test/playlist.m3u8');
    });
  });
  describe('processVideo', () => {
    it('should call createPresignedUrl for unprocessed video', async () => {
      (s3Service.createPresignedUrl as jest.Mock).mockResolvedValue('https://mock-url.com');

      // Mock fs methods to avoid actual file operations
      jest.spyOn(fs, 'existsSync').mockReturnValue(false);
      jest.spyOn(fs, 'mkdirSync').mockImplementation(() => undefined);
      jest.spyOn(fs, 'writeFileSync').mockImplementation(() => undefined);
      jest.spyOn(fs, 'readdirSync').mockReturnValue([]);
      jest.spyOn(fs, 'rmSync').mockImplementation(() => undefined);

      await service.processVideo('test');
      expect(s3Service.createPresignedUrl).toHaveBeenCalledWith('unprocessed-videos/test.mp4');
    });
  });
  describe('deleteVideo', () => {
    it('should delete video', async () => {
      await service.deleteVideo('test');
      expect(s3Service.deleteDirectory).toHaveBeenCalledWith('videos/test');
    });
  });
});
