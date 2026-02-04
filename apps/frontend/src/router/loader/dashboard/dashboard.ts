import { LoaderFunctionArgs, replace } from 'react-router-dom';

import { Paginated } from '../../../interfaces/pagination';
import { apiService } from '../../../services/api';
import { CollectionResponseDto } from '../../../services/api/collections';
import { PostResponseDto } from '../../../services/api/posts';
import { getQueryParamByRequest, setRequiredParams } from '../../../utils/queryParams';

export interface DashboardLoaderData {
  collections: Paginated<CollectionResponseDto>;
  posts: Paginated<PostResponseDto>;
}

export type DashboardLoaderParams = {
  postsOrderBy: keyof PostResponseDto;
  postsOrder: 'ASC' | 'DESC';
  collectionsOrderBy: keyof CollectionResponseDto;
  collectionsOrder: 'ASC' | 'DESC';
};

export const dashboardLoader = async (
  { request }: LoaderFunctionArgs<unknown>,
  defaultParams: DashboardLoaderParams,
): Promise<DashboardLoaderData | Response> => {
  const { missedParams, queryParams } = setRequiredParams(request, defaultParams);

  if (missedParams) {
    return replace(`${new URL(request.url).pathname}?${queryParams.toString()}`);
  }

  const postsOrderBy = getQueryParamByRequest<keyof PostResponseDto>(request, 'postsOrderBy') || defaultParams.postsOrderBy;
  const postsOrder = getQueryParamByRequest<'ASC' | 'DESC'>(request, 'postsOrder') || defaultParams.postsOrder;
  const collectionsOrderBy =
    getQueryParamByRequest<keyof CollectionResponseDto>(request, 'collectionsOrderBy') || defaultParams.collectionsOrderBy;
  const collectionsOrder = getQueryParamByRequest<'ASC' | 'DESC'>(request, 'collectionsOrder') || defaultParams.collectionsOrder;

  const collectionsPromise = apiService.collection.getAllSelf({
    page: 1,
    take: 6,
    order: collectionsOrder,
    orderBy: collectionsOrderBy,
  });

  const postsPromise = apiService.post.getAllSelf({
    page: 1,
    take: 6,
    order: postsOrder,
    orderBy: postsOrderBy,
  });

  const [collections, posts] = await Promise.all([collectionsPromise, postsPromise]);
  return {
    collections,
    posts,
  };
};
