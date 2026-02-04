import { Test } from '@nestjs/testing';
import * as dotenv from 'dotenv';

import { ConfigService } from './config.service';

jest.mock('dotenv', () => {
  return {
    __esModule: true,
    ...jest.requireActual('dotenv'),
  };
});

describe('ConfigService', () => {
  describe('env file', () => {
    describe('given valid file', () => {
      let service: ConfigService;
      beforeEach(async () => {
        const app = await Test.createTestingModule({
          providers: [
            {
              provide: ConfigService,
              useValue: new ConfigService('.env.test'),
            },
          ],
        }).compile();
        service = app.get<ConfigService>(ConfigService);
      });
      it('should pass validator', async () => {
        expect(service.get('NODE_ENV')).toEqual('test');
      });
    });
    describe('given invalid file', () => {
      describe('given existing, but invalid param', () => {
        beforeEach(() => {
          jest.spyOn(dotenv, 'parse').mockImplementationOnce(() => ({ NODE_ENV: 'test', PORT: 'sdf', FRONTEND_URL: 'http://localhost' }));
        });
        it('should not pass validator', async () => {
          expect.assertions(2);
          try {
            await Test.createTestingModule({
              providers: [
                {
                  provide: ConfigService,
                  useValue: new ConfigService('.env.test'),
                },
              ],
            }).compile();
          } catch (error) {
            expect(error).toBeDefined();
            expect(error.message).toEqual('Config validation error: "PORT" must be a number');
          }
        });
      });
      describe('given missing param', () => {
        beforeEach(() => {
          jest.spyOn(dotenv, 'parse').mockImplementationOnce(() => ({ NODE_ENV: 'test', PORT: '80', FRONTEND_URL: 'http://localhost' }));
        });
        it('should not pass validator', async () => {
          expect.assertions(2);
          try {
            await Test.createTestingModule({
              providers: [
                {
                  provide: ConfigService,
                  useValue: new ConfigService('.env.test'),
                },
              ],
            }).compile();
          } catch (error) {
            expect(error).toBeDefined();
            expect(error.message).toEqual('Config validation error: "S3_BUCKET_NAME" is required');
          }
        });
      });
    });
  });
});
