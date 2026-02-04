import { IsBoolean } from 'class-validator';

export class UpdateUserRolesDto {
  @IsBoolean()
  readonly isModerator: boolean;
}
