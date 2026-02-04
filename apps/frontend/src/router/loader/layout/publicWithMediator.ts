import { LoaderFunctionArgs } from 'react-router-dom';

import { User } from '../../../interfaces/user';
import { apiService } from '../../../services/api';

export interface PublicWithMediatorLayoutLoaderData {
  mediator: User;
}

export const publicWithMediatorLayoutLoader = async ({
  params,
}: LoaderFunctionArgs<unknown>): Promise<PublicWithMediatorLayoutLoaderData> => {
  if (!params.mediatorId) {
    throw new Error('No mediatorId provided');
  }
  const mediator = await apiService.user.getMediatorById(params.mediatorId);
  return {
    mediator,
  };
};
