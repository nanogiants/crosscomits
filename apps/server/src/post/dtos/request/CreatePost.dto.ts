import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsNotEmpty, IsObject, IsString } from 'class-validator';

import { HymnContent, H5PContent, ArticleContent } from '../../entities/post.entity';

export class CreatePostDto {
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

  @IsString()
  @IsNotEmpty()
  @IsIn(['article', 'h5p', 'hymn'])
  readonly type: 'article' | 'h5p' | 'hymn';

  @IsObject({ each: true })
  @Transform(({ value }) => JSON.parse(value))
  readonly content: HymnContent[] | H5PContent[] | ArticleContent[];
}
