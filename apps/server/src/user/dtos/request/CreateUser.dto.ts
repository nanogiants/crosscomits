import { IsNotEmpty, IsEmail, IsString, IsEnum } from 'class-validator';

import { AccessRole, accessRoles } from '../../../auth/types';

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  readonly email: string;

  @IsString()
  @IsNotEmpty()
  readonly password: string;

  @IsString()
  @IsNotEmpty()
  readonly firstname: string;

  @IsString()
  @IsNotEmpty()
  readonly lastname: string;

  @IsEnum(accessRoles, { each: true })
  @IsNotEmpty({ each: true })
  readonly roles: AccessRole[];
}
