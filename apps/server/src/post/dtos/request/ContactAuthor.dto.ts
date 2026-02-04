import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class ContactAuthorDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  message: string;
}
