import { REQUEST } from '@nestjs/core';
import { Test } from '@nestjs/testing';

import { SentryService } from './sentry.service';

jest.mock('@sentry/node', () => {
  return {
    startTransaction: jest.fn(() => {
      return {
        setContext: jest.fn(),
        startChild: jest.fn(),
      };
    }),
  };
});
describe('SentryService', () => {
  let service: SentryService;

  beforeEach(async () => {
    const app = await Test.createTestingModule({
      providers: [{ provide: REQUEST, useValue: Request }, SentryService],
    }).compile();

    service = await app.resolve<SentryService>(SentryService);
  });

  describe('transaction', () => {
    it('should be defined"', () => {
      expect(service.transaction).toBeDefined();
    });
    it('should call setContext"', () => {
      const spy = jest.spyOn(service.transaction, 'setContext');
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('startChild', () => {
    it('should be defined"', () => {
      expect(service.startChild).toBeDefined();
    });
    it('should be callable', () => {
      const spy = jest.spyOn(service, 'startChild');
      service.startChild({
        name: 'test',
      });
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith({
        name: 'test',
      });
    });
  });
});
