import { ExecutionContext } from '@nestjs/common';
import { HttpArgumentsHost } from '@nestjs/common/interfaces';
import { Reflector } from '@nestjs/core';

import { userFactory } from '../../__test__/utils/factories/entities/user.factory';

import { EntityGuard } from './entity.guard';

const mockExecutionContexts: ExecutionContext = {
  getType: jest.fn(),
  getArgByIndex: jest.fn(),
  getArgs: jest.fn(),
  getClass: jest.fn(),
  getHandler: jest.fn(),
  switchToHttp: jest.fn(),
  switchToRpc: jest.fn(),
  switchToWs: jest.fn(),
};

const mockHttpArgumentsHost: HttpArgumentsHost = {
  getRequest: jest.fn(),
  getResponse: jest.fn(),
  getNext: jest.fn(),
};

describe('EntityGuard', () => {
  let reflector: Reflector;
  let service: EntityGuard;

  beforeEach(() => {
    jest.clearAllMocks();
    reflector = new Reflector();
    service = new EntityGuard(reflector);
  });

  describe('given no refectorData', () => {
    describe('given user has no role', () => {
      it('should return true', () => {
        jest.spyOn(reflector, 'get').mockReturnValue(undefined);
        jest.spyOn(mockExecutionContexts, 'switchToHttp').mockReturnValue(mockHttpArgumentsHost);
        jest.spyOn(mockHttpArgumentsHost, 'getRequest').mockReturnValue({
          user: userFactory({ roles: [] }),
        });

        const result = service.canActivate(mockExecutionContexts);

        expect(result).toEqual(true);
      });
    });
    describe('given user has role', () => {
      it('should return true', () => {
        jest.spyOn(reflector, 'get').mockReturnValue(undefined);
        jest.spyOn(mockExecutionContexts, 'switchToHttp').mockReturnValue(mockHttpArgumentsHost);
        jest.spyOn(mockHttpArgumentsHost, 'getRequest').mockReturnValue({
          user: userFactory({ roles: ['mediator'] }),
        });

        const result = service.canActivate(mockExecutionContexts);

        expect(result).toEqual(true);
      });
    });
  });
  describe('given refectorData', () => {
    describe('given admin access required', () => {
      describe('given user has no role', () => {
        it('should return false', () => {
          jest.spyOn(reflector, 'get').mockReturnValue(['admin']);
          jest.spyOn(mockExecutionContexts, 'switchToHttp').mockReturnValue(mockHttpArgumentsHost);
          jest.spyOn(mockHttpArgumentsHost, 'getRequest').mockReturnValue({
            user: userFactory({ roles: [] }),
          });

          const result = service.canActivate(mockExecutionContexts);

          expect(result).toEqual(false);
        });
      });
      describe('given user has role', () => {
        it('should return true', () => {
          jest.spyOn(reflector, 'get').mockReturnValue(['admin']);
          jest.spyOn(mockExecutionContexts, 'switchToHttp').mockReturnValue(mockHttpArgumentsHost);
          jest.spyOn(mockHttpArgumentsHost, 'getRequest').mockReturnValue({
            user: userFactory({ roles: ['admin'] }),
          });

          const result = service.canActivate(mockExecutionContexts);

          expect(result).toEqual(true);
        });
      });
    });
    describe('given mediator access required', () => {
      describe('given user has no role', () => {
        it('should return false', () => {
          jest.spyOn(reflector, 'get').mockReturnValue(['mediator']);
          jest.spyOn(mockExecutionContexts, 'switchToHttp').mockReturnValue(mockHttpArgumentsHost);
          jest.spyOn(mockHttpArgumentsHost, 'getRequest').mockReturnValue({
            user: userFactory({ roles: [] }),
          });

          const result = service.canActivate(mockExecutionContexts);

          expect(result).toEqual(false);
        });
      });
      describe('given user has role', () => {
        it('should return true', () => {
          jest.spyOn(reflector, 'get').mockReturnValue(['mediator']);
          jest.spyOn(mockExecutionContexts, 'switchToHttp').mockReturnValue(mockHttpArgumentsHost);
          jest.spyOn(mockHttpArgumentsHost, 'getRequest').mockReturnValue({
            user: userFactory({ roles: ['mediator'] }),
          });

          const result = service.canActivate(mockExecutionContexts);

          expect(result).toEqual(true);
        });
      });
    });
    describe('given multiple access roles allowed', () => {
      describe('given user has admin role', () => {
        it('should return true', () => {
          jest.spyOn(reflector, 'get').mockReturnValue(['mediator', 'admin']);
          jest.spyOn(mockExecutionContexts, 'switchToHttp').mockReturnValue(mockHttpArgumentsHost);
          jest.spyOn(mockHttpArgumentsHost, 'getRequest').mockReturnValue({
            user: userFactory({ roles: ['admin'] }),
          });

          const result = service.canActivate(mockExecutionContexts);

          expect(result).toEqual(true);
        });
      });
      describe('given user has mediator role', () => {
        it('should return true', () => {
          jest.spyOn(reflector, 'get').mockReturnValue(['mediator', 'admin']);
          jest.spyOn(mockExecutionContexts, 'switchToHttp').mockReturnValue(mockHttpArgumentsHost);
          jest.spyOn(mockHttpArgumentsHost, 'getRequest').mockReturnValue({
            user: userFactory({ roles: ['mediator'] }),
          });

          const result = service.canActivate(mockExecutionContexts);

          expect(result).toEqual(true);
        });
      });
    });
  });
});
