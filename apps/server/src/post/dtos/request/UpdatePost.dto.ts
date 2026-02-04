import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsObject, IsString } from 'class-validator';

import { TagResponseDto } from '../../../tag/dtos/response/TagResponse.dto';
import { HymnContent, H5PContent, ArticleContent } from '../../entities/post.entity';

export class UpdatePostDto {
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

  @IsObject({ each: true })
  @IsNotEmpty()
  @Transform(({ value }) => JSON.parse(value))
  readonly tags: TagResponseDto[];

  @IsObject({ each: true })
  @Transform(({ value }) => JSON.parse(value))
  readonly content: HymnContent[] | H5PContent[] | ArticleContent[];
}
