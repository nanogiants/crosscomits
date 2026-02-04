import { LoaderFunctionArgs, replace } from 'react-router-dom';

import { GetPaginatedPayload, Paginated } from '../../../interfaces/pagination';
import { apiService } from '../../../services/api';
import { CollectionResponseDto } from '../../../services/api/collections';
import { getQueryParamByRequest, setRequiredParams } from '../../../utils/queryParams';

export interface CollectionsLoaderData {
  collections: Paginated<CollectionResponseDto>;
  navlinkPrefix: string;
}

export type CollectionsLoaderParams = {
  page: string;
  take: string;
  order: 'ASC' | 'DESC';
  orderBy: keyof CollectionResponseDto;
  tags?: string;
};

export const collectionsLoader = async (
  { request }: LoaderFunctionArgs<unknown>,
  requiredParams: CollectionsLoaderParams,
): Promise<CollectionsLoaderData | Response> => {
  const { missedParams, queryParams } = setRequiredParams(request, requiredParams);

  if (missedParams) {
    return replace(`${new URL(request.url).pathname}?${queryParams.toString()}`);
  }

  const pagination: GetPaginatedPayload = {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    page: parseInt(getQueryParamByRequest(request, 'page')!, 10),
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    take: parseInt(getQueryParamByRequest(request, 'take')!, 10),
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    order: getQueryParamByRequest<GetPaginatedPayload['order']>(request, 'order')!,
    orderBy: getQueryParamByRequest<keyof CollectionResponseDto>(request, 'orderBy'),
  };

  const tagNameArray = getQueryParamByRequest(request, 'tags')
    ?.split(',')
    .map(tagName => tagName.trim());

  if (tagNameArray?.length) {
    pagination.tags = tagNameArray;
  }

  const collections = await apiService.collection.getAll(pagination);
  return {
    collections,
    navlinkPrefix: '',
  };
};
