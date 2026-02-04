import { SelectQueryBuilder } from 'typeorm';

import { CollectionPageOptionsDto } from '../collection/dtos/request/CollectionPageOptions.dto';
import { PageOptionsDto } from '../shared/dtos/request/PageOptions.dto';
import { BaseEntity } from '../shared/entities/BaseEntity.entity';

export const addPaginationToQueryBuilder = <T extends BaseEntity>(
  queryBuilder: SelectQueryBuilder<T>,
  pageOptionsDto: PageOptionsDto<T>,
) => {
  queryBuilder.take(pageOptionsDto.take);
  queryBuilder.skip(pageOptionsDto.skip);
  queryBuilder.addOrderBy(`${queryBuilder.alias}.${String(pageOptionsDto.orderBy || 'createdAt')}`, pageOptionsDto.order);
};

export const addSearchToQueryBuilder = <T extends BaseEntity>(
  queryBuilder: SelectQueryBuilder<T>,
  pageOptionsDto: PageOptionsDto<T>,
  searchFields: (keyof T)[],
) => {
  if (!pageOptionsDto.search) {
    return;
  }
  searchFields.forEach(field => {
    queryBuilder.orWhere(`${queryBuilder.alias}.${String(field)} LIKE :search`, { search: `%${pageOptionsDto.search}%` });
  });
};

export const addTagsToQueryBuilder = <T extends BaseEntity>(
  queryBuilder: SelectQueryBuilder<T>,
  pageOptionsDto: CollectionPageOptionsDto,
) => {
  if (!pageOptionsDto.tags || pageOptionsDto.tags.length === 0) {
    return;
  }
  queryBuilder
    .innerJoin('collection.collectionPosts', 'collectionPosts')
    .innerJoin('collectionPosts.post', 'post')
    .innerJoin('post.tags', 'tags')
    .andWhere('tags.name IN (:...tagNames)', { tagNames: pageOptionsDto.tags })
    .distinct(true);
};
