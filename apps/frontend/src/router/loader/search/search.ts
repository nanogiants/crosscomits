import { LoaderFunctionArgs } from 'react-router-dom';

import { GetPaginatedPayload, Paginated } from '../../../interfaces/pagination';
import { User } from '../../../interfaces/user';
import { apiService } from '../../../services/api';
import { CollectionResponseDto } from '../../../services/api/collections';
import { getQueryParamByRequest } from '../../../utils/queryParams';

export interface SearchLoaderData {
  collections: Paginated<CollectionResponseDto>;
  mediators: Paginated<User>;
}

export type SearchLoaderParams = {
  q: string;
};

export const searchLoader = async ({ request }: LoaderFunctionArgs<unknown>): Promise<SearchLoaderData | Response | null> => {
  // const requiredParams: SearchLoaderParams = {
  //   q: '',
  // };

  // const { missedParams, queryParams } = setRequiredParams(request, requiredParams);
  // const { deletedParams, queryParams: cleanedUpQueryParams } = removeNotRequiredParams(queryParams, requiredParams);
  // if (missedParams || deletedParams) {
  //   return replace(`${new URL(request.url).pathname}?${cleanedUpQueryParams.toString()}`);
  // }

  const searchQueryParam = getQueryParamByRequest(request, 'q');
  if (!searchQueryParam) {
    return null;
  }

  const pagination: GetPaginatedPayload = {
    page: 1,
    take: 50,
    order: 'ASC',
    orderBy: null,
    search: searchQueryParam,
  };

  const [collections, mediators] = await Promise.all([
    apiService.collection.getAll(pagination),
    apiService.user.getAllMediators(pagination),
  ]);

  return { collections, mediators };
};
