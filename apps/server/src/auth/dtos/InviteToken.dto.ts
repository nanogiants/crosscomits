import { IsNotEmpty, IsEnum, ArrayNotEmpty } from 'class-validator';

import { AccessRole, accessRoles } from '../types';

export class CreateInviteTokenDto {
  @IsEnum(accessRoles, { each: true })
  @IsNotEmpty({ each: true })
  @ArrayNotEmpty()
  readonly roles: AccessRole[];
}
