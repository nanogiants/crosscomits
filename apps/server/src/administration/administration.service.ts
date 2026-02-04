import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AccessRole } from '../auth/types';
import { PageOptionsDto } from '../shared/dtos/request/PageOptions.dto';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';

import { UpdateUserRolesDto } from './dtos/request/UpdateUserRole.dto';

@Injectable()
export class AdministrationService {
  constructor(
    private userService: UserService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async getAllUsersForAdministration(user: User, pageOptionsDto: PageOptionsDto<User>) {
    return this.userService.getAllUsersForAdministrationPaginated(user, pageOptionsDto);
  }

  async updateUserRoles(userId: string, updateUserRolesDto: UpdateUserRolesDto) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });
    if (!user) {
      throw new NotFoundException();
    }

    const newRoles: AccessRole[] = updateUserRolesDto.isModerator
      ? Array.from(new Set([...user.roles, 'moderator']))
      : user.roles.filter(r => r !== 'moderator');

    return this.userRepository.save({
      ...user,
      roles: newRoles,
    });
  }
}
