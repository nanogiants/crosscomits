import { LoaderFunctionArgs, replace } from 'react-router-dom';

import { GetPaginatedPayload, Paginated } from '../../../../interfaces/pagination';
import { apiService } from '../../../../services/api';
import { PostResponseDto } from '../../../../services/api/posts';
import { getQueryParamByRequest, removeNotRequiredParams, setRequiredParams } from '../../../../utils/queryParams';

export interface DashboardPostsLoaderData {
  posts: Paginated<PostResponseDto>;
}

export type DashboardPostsLoaderParams = {
  page: string;
  take: string;
  order: 'ASC' | 'DESC';
  orderBy: keyof PostResponseDto;
};

export const dashboardPostsLoader = async (
  { request }: LoaderFunctionArgs<unknown>,
  requiredParams: DashboardPostsLoaderParams,
): Promise<DashboardPostsLoaderData | Response> => {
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
    orderBy: getQueryParamByRequest<keyof PostResponseDto>(request, 'orderBy'),
  };
  const posts = await apiService.post.getAllSelf(pagination);
  return {
    posts,
  };
};
