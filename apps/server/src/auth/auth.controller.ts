import { BadRequestException, Body, Controller, Post, Res } from '@nestjs/common';
import { CookieOptions, Response } from 'express';

import { ConfigService } from '../config/config.service';
import { User } from '../user/entities/user.entity';
import { UserTransformer } from '../user/user.transformer';

import { AuthService } from './auth.service';
import { AccessRoles } from './decorators/entity.decorator';
import { Public } from './decorators/publicroute';
import { RequestEntity } from './decorators/requestEntity.decorator';
import { CreateInviteTokenDto } from './dtos/InviteToken.dto';
import { LoginUserDto } from './dtos/LoginUser.dto';
import { RegisterUserDto } from './dtos/RegisterUser.dto';
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private userTransformer: UserTransformer,
    private configService: ConfigService,
  ) {}

  @Post('logout')
  @Public()
  async userLogout(@Res({ passthrough: true }) res: Response) {
    removeCookieFromResponse('auth_token', res, this.configService);

    return {
      message: 'User logged out successfully',
    };
  }

  @Post('register')
  @Public()
  async userRegister(@Body() registerUserDto: RegisterUserDto, @Res({ passthrough: true }) res: Response) {
    const created = await this.authService.register({
      email: registerUserDto.email,
      password: registerUserDto.password,
      password2: registerUserDto.password2,
      token: registerUserDto.token,
      firstname: registerUserDto.firstname,
      lastname: registerUserDto.lastname,
    });
    attachCookieToResponse('auth_token', res, created.access_token, this.configService);

    return {
      user: await this.userTransformer.transformUserEntityToUserReponseDto(created.user),
    };
  }

  @Post('login')
  @Public()
  async userLogin(@Body() loginUserDto: LoginUserDto, @Res({ passthrough: true }) res: Response) {
    const found = await this.authService.login(loginUserDto.email, loginUserDto.password);
    attachCookieToResponse('auth_token', res, found.access_token, this.configService);

    return {
      user: await this.userTransformer.transformUserEntityToUserReponseDto(found.user),
    };
  }

  @Post('create-invite-token')
  @AccessRoles('mediator', 'admin')
  async createInviteToken(@RequestEntity() user: User, @Body() inviteTokenDto: CreateInviteTokenDto) {
    const isMediatorOnly = !user.roles.includes('admin');
    if (isMediatorOnly && (inviteTokenDto.roles.includes('moderator') || inviteTokenDto.roles.includes('admin'))) {
      throw new BadRequestException('You are not allowed to create an invite token with moderator or admin roles');
    }
    if (inviteTokenDto.roles.includes('admin')) {
      throw new BadRequestException('You are not allowed to create an invite token with admin roles');
    }
    const token = await this.authService.createInviteToken(inviteTokenDto);
    return {
      token,
    };
  }
}

const getCookieConfig = (configService: ConfigService): CookieOptions => {
  return {
    httpOnly: false,
    secure: configService.get('NODE_ENV') !== 'local',
    sameSite: configService.get('NODE_ENV') !== 'local' ? 'none' : 'lax', // 'none' for cross-site, 'lax' for local dev
    domain: configService.get('NODE_ENV') !== 'local' ? '.nanogiants-services.de' : undefined, // allow cookie on all
  };
};

const attachCookieToResponse = (cookieName: string, res: Response, token: string, configService: ConfigService) => {
  res.cookie(cookieName, token, getCookieConfig(configService));
};

const removeCookieFromResponse = (cookieName: string, res: Response, configService: ConfigService) => {
  res.clearCookie(cookieName, getCookieConfig(configService));
};
