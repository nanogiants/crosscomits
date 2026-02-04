import { Transform } from 'class-transformer';
import { IsArray, IsOptional, IsString } from 'class-validator';

import { PageOptionsDto } from '../../../shared/dtos/request/PageOptions.dto';
import { Collection } from '../../entities/collection.entity';

export class CollectionPageOptionsDto extends PageOptionsDto<Collection> {
  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? value : (value?.split(',') ?? [])))
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
