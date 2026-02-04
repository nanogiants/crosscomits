import { LoaderFunctionArgs, redirect } from 'react-router-dom';

import { ROUTE_SEGEMENTS } from '../../..';
import { apiService } from '../../../../services/api';
import { ModerationResponseDto } from '../../../../services/api/moderation';

export interface ModerationPostLoaderData {
  post: ModerationResponseDto;
}

export const moderationPostLoader = async ({ params }: LoaderFunctionArgs<unknown>) => {
  if (!params.postId) {
    throw new Error('No postId provided');
  }

  try {
    const post = await apiService.moderation.getById(params.postId);
    return {
      post,
    };
  } catch (error) {
    return redirect(ROUTE_SEGEMENTS.NOT_FOUND);
  }
};
