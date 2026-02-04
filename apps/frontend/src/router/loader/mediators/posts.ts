import { LoaderFunctionArgs, replace } from 'react-router-dom';

import { GetPaginatedPayload } from '../../../interfaces/pagination';
import { apiService } from '../../../services/api';
import { PostResponseDto } from '../../../services/api/posts';
import { getQueryParamByRequest, removeNotRequiredParams, setRequiredParams } from '../../../utils/queryParams';
import { PostsLoaderData, PostsLoaderParams } from '../posts/posts';

export const mediatorsCollectionPostsLoader = async ({
  params,
  request,
}: LoaderFunctionArgs<unknown>): Promise<PostsLoaderData | Response> => {
  if (!params.collectionId) {
    throw new Error('No collectionId provided');
  }
  const requiredParams: PostsLoaderParams = {
    page: '1',
    take: '4',
    order: 'ASC',
    orderBy: 'createdAt',
  };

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
  const posts = await apiService.collection.getPosts(params.collectionId, pagination);
  return {
    posts,
  };
};
