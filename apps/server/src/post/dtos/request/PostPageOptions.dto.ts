import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString } from 'class-validator';

import { PageOptionsDto } from '../../../shared/dtos/request/PageOptions.dto';
import { Post } from '../../entities/post.entity';

export class PostPageOptionsDto extends PageOptionsDto<Post> {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Type(() => String)
  tagIds?: string[];
}
