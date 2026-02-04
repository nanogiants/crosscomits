import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';

export class CreateCollectionDto {
  @IsString()
  @IsNotEmpty()
  readonly title: string;

  @IsString()
  @IsNotEmpty()
  readonly subheader: string;

  @IsBoolean()
  @IsNotEmpty()
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  readonly downloadable: boolean;

  @IsString({ each: true })
  @IsNotEmpty()
  @Transform(({ value }) => JSON.parse(value))
  readonly tags: string[];

  @IsString({ each: true })
  @IsNotEmpty()
  @Transform(({ value }) => JSON.parse(value))
  readonly postIds: string[];
}
