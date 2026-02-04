import { Test, TestingModule } from '@nestjs/testing';

import { version } from '../../package.json';

import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let app: TestingModule;

  beforeAll(async () => {
    app = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();
  });

  describe('getData', () => {
    it('should return "Hello New API Version 0.0.2"', () => {
      const appController = app.get<AppController>(AppController);
      expect(appController.getData()).toEqual({ message: `Hello New API Version ${version}` });
    });
  });
});
