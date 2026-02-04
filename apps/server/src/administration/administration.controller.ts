import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';

import { AccessRoles } from '../auth/decorators/entity.decorator';
import { RequestEntity } from '../auth/decorators/requestEntity.decorator';
import { PageOptionsDto } from '../shared/dtos/request/PageOptions.dto';
import { User } from '../user/entities/user.entity';
import { UserTransformer } from '../user/user.transformer';

import { AdministrationService } from './administration.service';
import { UpdateUserRolesDto } from './dtos/request/UpdateUserRole.dto';

@Controller('administration')
export class AdministrationController {
  constructor(
    private readonly administrationService: AdministrationService,
    private userTransformer: UserTransformer,
  ) {}

  @Get()
  @AccessRoles('admin')
  async getAllUsersForAdministration(@Query() pageOptionsDto: PageOptionsDto<User>, @RequestEntity() user: User) {
    return this.administrationService.getAllUsersForAdministration(user, pageOptionsDto);
  }

  @Patch('user/:id/roles/moderator')
  @AccessRoles('admin')
  async updateUserRoles(@Param('id') userId: string, @Body() updateUserRolesDto: UpdateUserRolesDto) {
    const updated = await this.administrationService.updateUserRoles(userId, updateUserRolesDto);
    return this.userTransformer.transformUserEntityToUserReponseDto(updated);
  }
}
