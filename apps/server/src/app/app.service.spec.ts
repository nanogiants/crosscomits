import { Test } from '@nestjs/testing';

import { version } from '../../package.json';

import { AppService } from './app.service';

describe('AppService', () => {
  let service: AppService;

  beforeAll(async () => {
    const app = await Test.createTestingModule({
      providers: [AppService],
    }).compile();

    service = app.get<AppService>(AppService);
  });

  describe('getData', () => {
    it('should return "Hello New API Version x.x.x"', () => {
      expect(service.getData()).toEqual({ message: `Hello New API Version ${version}` });
    });
  });
});
