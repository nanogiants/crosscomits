import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';

import { ConfigModule } from '../config/config.module';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';

import { AuthService } from './auth.service';
import { InviteToken } from './entities/invitetoken.entity';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let userService: UserService;
  let jwtService: JwtService;
  let inviteTokenRepo: Repository<InviteToken>;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule],
      providers: [
        { provide: getRepositoryToken(InviteToken), useClass: Repository },
        AuthService,
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
            verify: jest.fn(),
          },
        },
        {
          provide: UserService,
          useValue: {
            create: jest.fn(),
            findOneByEmail: jest.fn(),
            findOneById: jest.fn(),
          },
        },
      ],
    }).compile();
    service = module.get<AuthService>(AuthService);
    userService = module.get<UserService>(UserService);
    jwtService = module.get<JwtService>(JwtService);
    inviteTokenRepo = module.get(getRepositoryToken(InviteToken));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    describe('given passwords do not match', () => {
      it('should throw an BadRequestException', async () => {
        const email = 'test@test.de';
        const password = 'password';
        const password2 = 'password2';
        expect.assertions(2);
        try {
          await service.register({
            email,
            password,
            password2,
            firstname: 'firstname',
            lastname: 'lastname',
            token: '123',
          });
        } catch (error) {
          expect(error).toBeInstanceOf(BadRequestException);
          expect(error.message).toEqual("Passwords don't match");
        }
      });
    });
    describe('given invalid invite token', () => {
      it('should throw BadRequestException if token not found', async () => {
        jest.spyOn(inviteTokenRepo, 'findOne').mockResolvedValueOnce(null);
        expect.assertions(2);
        try {
          await service.register({
            email: 'test@test.de',
            password: 'password',
            password2: 'password',
            firstname: 'firstname',
            lastname: 'lastname',
            token: '123',
          });
        } catch (error) {
          expect(error).toBeInstanceOf(BadRequestException);
          expect(error.message).toEqual('Invalid invite token');
        }
      });
      it('should throw BadRequestException if token has no roles', async () => {
        const inviteToken = new InviteToken();
        inviteToken.roles = [];
        jest.spyOn(inviteTokenRepo, 'findOne').mockResolvedValueOnce(inviteToken);
        expect.assertions(2);
        try {
          await service.register({
            email: 'test@test.de',
            password: 'password',
            password2: 'password',
            firstname: 'firstname',
            lastname: 'lastname',
            token: '123',
          });
        } catch (error) {
          expect(error).toBeInstanceOf(BadRequestException);
          expect(error.message).toEqual('Invalid invite token');
        }
      });
    });
    describe('given an existing user', () => {
      it('should throw an BadRequestException', async () => {
        const email = 'test@test.de';
        const password = 'password';
        const password2 = 'password';
        const inviteToken = new InviteToken();
        inviteToken.roles = ['mediator'];
        jest.spyOn(inviteTokenRepo, 'findOne').mockResolvedValueOnce(inviteToken);
        jest.spyOn(userService, 'findOneByEmail').mockResolvedValueOnce(new User());
        expect.assertions(1);
        try {
          await service.register({
            email,
            password,
            password2,
            firstname: 'firstname',
            lastname: 'lastname',
            token: '123',
          });
        } catch (error) {
          expect(error).toBeInstanceOf(BadRequestException);
        }
      });
    });
    describe('given no existing user', () => {
      it('should return user and token', async () => {
        const email = 'test@test.de';
        const password = 'password';
        const password2 = 'password';
        const user = new User();
        const inviteToken = new InviteToken();
        inviteToken.id = '1';
        inviteToken.roles = ['mediator'];
        jest.spyOn(inviteTokenRepo, 'findOne').mockResolvedValueOnce(inviteToken);
        jest.spyOn(userService, 'findOneByEmail').mockResolvedValueOnce(null);
        jest.spyOn(userService, 'create').mockResolvedValueOnce(user);
        jest.spyOn(jwtService, 'sign').mockImplementationOnce(() => 'token');
        jest.spyOn(inviteTokenRepo, 'delete').mockImplementationOnce(() =>
          Promise.resolve({
            raw: 1,
            affected: 1,
          }),
        );

        const result = await service.register({
          email,
          password,
          password2,
          firstname: 'firstname',
          lastname: 'lastname',
          token: '123',
        });
        expect(result.user).toEqual(user);
        expect(result.access_token).toEqual('token');
      });
    });
  });
  describe('login', () => {
    describe('given no user', () => {
      it('should throw an UnauthorizedException', async () => {
        const email = 'test@test.de';
        const password = 'password';
        jest.spyOn(userService, 'findOneByEmail').mockResolvedValueOnce(null);
        expect.assertions(1);
        try {
          await service.login(email, password);
        } catch (error) {
          expect(error).toBeInstanceOf(UnauthorizedException);
        }
      });
    });
    describe('given passwords do not match', () => {
      it('should throw an UnauthorizedException', async () => {
        const email = 'test@test.de';
        const password = 'password';
        const user = new User();
        jest.spyOn(userService, 'findOneByEmail').mockResolvedValueOnce(user);
        jest.spyOn(bcrypt, 'compare').mockImplementationOnce(() => Promise.resolve(false));
        expect.assertions(1);
        try {
          await service.login(email, password);
        } catch (error) {
          expect(error).toBeInstanceOf(UnauthorizedException);
        }
      });
    });
    describe('given correct credentials', () => {
      it('should return user and token', async () => {
        const email = 'test@test.de';
        const password = 'password';
        const user = new User();
        user.password = 'password';
        user.roles = ['mediator'];
        jest.spyOn(userService, 'findOneByEmail').mockResolvedValueOnce(user);
        jest.spyOn(bcrypt, 'compare').mockImplementationOnce(() => Promise.resolve(true));
        jest.spyOn(jwtService, 'sign').mockImplementationOnce(() => 'token');

        const result = await service.login(email, password);
        expect(result.user).toEqual(user);
        expect(result.access_token).toEqual('token');
      });
    });
  });
  describe('findUserByJwt', () => {
    it('should return a user', async () => {
      const payload = { sub: '123', roles: [] };
      const user = new User();
      const findSpy = jest.spyOn(userService, 'findOneById').mockResolvedValueOnce(user);
      await service.findUserByJwt(payload);
      expect(findSpy).toHaveBeenCalledWith(payload.sub);
    });
  });
});
