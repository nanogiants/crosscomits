import { DeleteObjectsCommandOutput } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Test, TestingModule } from '@nestjs/testing';

import { ConfigService } from '../../config/config.service';

import { S3Service } from './s3.service';

jest.mock('../../config/config.service', () => ({
  ConfigService: jest.fn().mockImplementation(() => ({
    get: jest.fn(key => {
      if (key === 'S3_BUCKET_NAME') {
        return 'your-bucket-name';
      }
      return 'some-default-value';
    }),
  })),
}));

jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn(() => ({
    send: jest.fn(),
  })),
  ListObjectsV2Command: jest.fn(),
  PutObjectCommand: jest.fn(),
  GetObjectCommand: jest.fn(),
  DeleteObjectCommand: jest.fn(),
  DeleteObjectsCommand: jest.fn(),
}));

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: jest.fn(),
}));

describe('S3Service', () => {
  let service: S3Service;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [S3Service, { provide: ConfigService, useValue: new ConfigService('.env.test') }],
    }).compile();
    service = module.get<S3Service>(S3Service);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create S3Service instance', () => {
    expect(service).toBeInstanceOf(S3Service);
  });

  it('should use local S3Client config if NODE_ENV is local', () => {
    const configMock = {
      get: jest.fn(key => (key === 'NODE_ENV' ? 'local' : 'your-bucket-name')) as unknown as <T extends keyof any>(key: T) => any,
    };
    const s3Service = new S3Service(configMock as ConfigService);
    expect(configMock.get as jest.Mock).toHaveBeenCalledWith('NODE_ENV');
    expect(s3Service.s3).toBeDefined();
  });

  it('should use default S3Client config if NODE_ENV is not local', () => {
    const configMock = {
      get: jest.fn(key => (key === 'NODE_ENV' ? 'production' : 'your-bucket-name')) as unknown as <T extends keyof any>(key: T) => any,
    };
    const s3Service = new S3Service(configMock as ConfigService);
    expect(configMock.get as jest.Mock).toHaveBeenCalledWith('NODE_ENV');
    expect(s3Service.s3).toBeDefined();
  });

  it('should call getAllObjects method', async () => {
    const mockResponse = { Contents: [{ Key: 'file1' }, { Key: 'file2' }] };
    jest.spyOn(service.s3, 'send').mockImplementationOnce(() => mockResponse);
    const result = await service.getAllObjects();
    expect(result).toEqual(mockResponse);
    expect(service.s3.send).toHaveBeenCalledWith(expect.anything());
  });

  it('should call getAllObjectsInDirectory method', async () => {
    const mockResponse = { Contents: [{ Key: 'dir/file1' }, { Key: 'dir/file2' }] };
    jest.spyOn(service.s3, 'send').mockImplementationOnce(() => mockResponse);
    const result = await service.getAllObjectsInDirectory('dir');
    expect(result).toEqual(mockResponse);
    expect(service.s3.send).toHaveBeenCalledWith(expect.anything());
  });

  it('should call deleteDirectory method', async () => {
    const mockObjects = { Contents: [{ Key: 'dir/file1' }, { Key: 'dir/file2' }] } as unknown as DeleteObjectsCommandOutput;
    jest.spyOn(service, 'getAllObjectsInDirectory').mockImplementationOnce(() => Promise.resolve(mockObjects));
    jest.spyOn(service.s3, 'send').mockImplementationOnce(() => {
      //
    });
    const result = await service.deleteDirectory('dir');
    expect(result).toBeUndefined();
    expect(service.getAllObjectsInDirectory).toHaveBeenCalledWith('dir');
    expect(service.s3.send).toHaveBeenCalledWith(expect.anything());
  });

  it('should call deleteFile method', async () => {
    const mockResponse = {};
    jest.spyOn(service.s3, 'send').mockImplementationOnce(() => mockResponse);
    const result = await service.deleteFile({ name: 'file1' });
    expect(result).toEqual(mockResponse);
    expect(service.s3.send).toHaveBeenCalledWith(expect.anything());
  });

  it('should call uploadFile method', async () => {
    const mockResponse = {};
    jest.spyOn(service.s3, 'send').mockImplementationOnce(() => mockResponse);
    const result = await service.uploadFile({ name: 'file1', file: Buffer.from('mock data') });
    expect(result).toEqual(mockResponse);
    expect(service.s3.send).toHaveBeenCalledWith(expect.anything());
  });

  it('should call createPresignedUrl method', async () => {
    const mockResponse = 'http://mockurl.com';
    // eslint-disable-next-line
    // @ts-expect-error
    getSignedUrl.mockImplementationOnce(() => Promise.resolve(mockResponse));
    const result = await service.createPresignedUrl('file1');
    expect(result).toEqual(mockResponse);
  });

  describe('createPublicUrl', () => {
    it('should return local URL if NODE_ENV is local', async () => {
      const configMock = {
        get: jest.fn(key => {
          if (key === 'NODE_ENV') return 'local';
          if (key === 'S3_BUCKET_NAME') return 'bucket';
          return '';
        }) as unknown as <T extends keyof any>(key: T) => any,
      };
      const s3Service = new S3Service(configMock as ConfigService);
      const url = await s3Service.createPublicUrl('file.png');
      expect(url).toBe('http://localhost:11001/bucket/file.png');
    });
    it('should return AWS S3 URL if NODE_ENV is not local', async () => {
      const configMock = {
        get: jest.fn(key => {
          if (key === 'NODE_ENV') return 'production';
          if (key === 'S3_BUCKET_NAME') return 'bucket';
          return '';
        }) as unknown as <T extends keyof any>(key: T) => any,
      };
      const s3Service = new S3Service(configMock as ConfigService);
      const url = await s3Service.createPublicUrl('file.png');
      expect(url).toBe('https://bucket.s3.eu-central-1.amazonaws.com/file.png');
    });
  });
});
