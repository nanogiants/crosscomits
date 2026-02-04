import { LoaderFunctionArgs, redirect } from 'react-router-dom';

import { ROUTE_SEGEMENTS } from '../../..';
import { apiService } from '../../../../services/api';
import { PostResponseDto } from '../../../../services/api/posts';

export interface DashboardEditPostLoaderData {
  post: PostResponseDto;
}

export const dashboardEditPostLoader = async ({ params }: LoaderFunctionArgs<unknown>) => {
  if (!params.postId) {
    throw new Error('No postId provided');
  }

  try {
    const post = await apiService.post.getByIdSelf(params.postId);

    return {
      post,
    };
  } catch (error) {
    return redirect(ROUTE_SEGEMENTS.NOT_FOUND);
  }
};
