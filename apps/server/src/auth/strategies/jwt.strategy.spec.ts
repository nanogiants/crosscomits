import { UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { ConfigModule } from '../../config/config.module';
import { User } from '../../user/entities/user.entity';
import { AuthService } from '../auth.service';

import { JwtStrategy } from './jwt.strategy';

jest.mock('bcrypt');

describe('JwtStrategy', () => {
  let service: JwtStrategy;
  let authService: AuthService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule],
      providers: [
        JwtStrategy,
        {
          provide: AuthService,
          useValue: {
            findUserByJwt: jest.fn(),
          },
        },
      ],
    }).compile();
    service = module.get<JwtStrategy>(JwtStrategy);
    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validate', () => {
    describe('given no user is found', () => {
      it('should throw an UnauthorizedException', async () => {
        jest.spyOn(authService, 'findUserByJwt').mockResolvedValueOnce(null);
        expect.assertions(1);
        try {
          await service.validate({ sub: 'test', roles: [] });
        } catch (error) {
          expect(error).toBeInstanceOf(UnauthorizedException);
        }
      });
    });
    describe('given user is found', () => {
      it('should return user', async () => {
        const user = new User();
        jest.spyOn(authService, 'findUserByJwt').mockResolvedValueOnce(user);

        const result = await service.validate({ sub: 'test', roles: [] });
        expect(result).toEqual(user);
      });
    });
  });
});
