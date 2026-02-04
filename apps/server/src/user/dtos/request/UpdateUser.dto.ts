import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsNotEmpty, IsObject, IsString } from 'class-validator';

export class UpdateAddressDto {
  @IsString()
  @IsNotEmpty()
  readonly street: string;

  @IsString()
  @IsNotEmpty()
  readonly streetNumber: string;

  @IsString()
  @IsNotEmpty()
  readonly city: string;

  @IsString()
  @IsNotEmpty()
  readonly zip: string;
}

export class UpdateUserRequestDto {
  @IsString()
  @IsNotEmpty()
  readonly firstname: string;

  @IsString()
  @IsNotEmpty()
  readonly lastname: string;

  @IsString()
  readonly description: string;

  @IsString()
  readonly job: string;

  // @IsNotEmpty()
  // @Transform(({ value }) => JSON.parse(value))
  // @IsObject()
  // readonly address: UpdateAddressDto;

  @IsEmail()
  @IsNotEmpty()
  readonly email: string;

  @IsNotEmpty()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  readonly emailPublic: boolean;

  @IsString()
  readonly phone: string;
}
