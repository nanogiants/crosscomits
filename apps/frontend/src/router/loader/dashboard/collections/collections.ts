import { LoaderFunctionArgs, replace } from 'react-router-dom';

import { GetPaginatedPayload, Paginated } from '../../../../interfaces/pagination';
import { apiService } from '../../../../services/api';
import { CollectionResponseDto } from '../../../../services/api/collections';
import { getQueryParamByRequest, removeNotRequiredParams, setRequiredParams } from '../../../../utils/queryParams';

export interface DashboardCollectionsLoaderData {
  collections: Paginated<CollectionResponseDto>;
}

export type DashboardCollectionsLoaderParams = {
  page: string;
  take: string;
  order: 'ASC' | 'DESC';
  orderBy: keyof CollectionResponseDto;
};

export const dashboardCollectionsLoader = async (
  { request }: LoaderFunctionArgs<unknown>,
  requiredParams: DashboardCollectionsLoaderParams,
): Promise<DashboardCollectionsLoaderData | Response> => {
  const { missedParams, queryParams } = setRequiredParams(request, requiredParams);
  const { deletedParams, queryParams: cleanedUpQueryParams } = removeNotRequiredParams(queryParams, requiredParams);
  if (missedParams || deletedParams) {
    return replace(`${new URL(request.url).pathname}?${cleanedUpQueryParams.toString()}`);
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
  const collections = await apiService.collection.getAllSelf(pagination);
  return {
    collections,
  };
};
