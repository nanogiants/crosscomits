import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';

import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';

import { CreateInviteTokenDto } from './dtos/InviteToken.dto';
import { InviteToken } from './entities/invitetoken.entity';
import { AccessRole, JwtPayload } from './types';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(InviteToken)
    private inviteTokenRepository: Repository<InviteToken>,
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async register(options: { email: string; password: string; password2: string; token: string; firstname: string; lastname: string }) {
    const { email, password, password2, token, firstname, lastname } = options;
    if (password !== password2) {
      throw new BadRequestException("Passwords don't match");
    }

    const hasInviteToken = await this.inviteTokenRepository.findOne({
      where: {
        token,
      },
    });

    if (!hasInviteToken || hasInviteToken.roles.length === 0) {
      throw new BadRequestException('Invalid invite token');
    }

    const existingUser = await this.userService.findOneByEmail(email);
    if (existingUser) {
      throw new BadRequestException('User already exists');
    }
    const newUser = await this.userService.create({
      email,
      password,
      firstname,
      lastname,
      roles: hasInviteToken.roles,
    });

    await this.inviteTokenRepository.delete(hasInviteToken.id);

    return {
      user: newUser,
      access_token: this.createToken(newUser.id, newUser.roles),
    };
  }

  async login(email: string, pass: string) {
    const user = await this.userService.findOneByEmail(email);
    if (!user) {
      throw new UnauthorizedException();
    }
    const passwordsMatch = await bcrypt.compare(pass, user.password);
    if (!passwordsMatch) {
      throw new UnauthorizedException();
    }

    return {
      user,
      access_token: this.createToken(user.id, user.roles),
    };
  }

  async findUserByJwt(payload: JwtPayload): Promise<User | null> {
    return this.userService.findOneById(payload.sub);
  }

  async decodeToken(token: string): Promise<JwtPayload> {
    try {
      return this.jwtService.verify<JwtPayload>(token);
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private createToken(id: string, roles: AccessRole[]): string {
    const payload: JwtPayload = { sub: id, roles };
    return this.jwtService.sign(payload);
  }

  async createInviteToken(payload: CreateInviteTokenDto): Promise<string> {
    const token = new InviteToken();
    token.roles = payload.roles;
    const created = await this.inviteTokenRepository.save(token);
    return created.token;
  }
}
