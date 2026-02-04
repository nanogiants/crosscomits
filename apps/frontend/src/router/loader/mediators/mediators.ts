import { LoaderFunctionArgs } from 'react-router-dom';

import { Paginated } from '../../../interfaces/pagination';
import { User } from '../../../interfaces/user';
import { apiService } from '../../../services/api';

export type MediatorsLoaderData = { mediators: Paginated<User> };

export async function mediatorsLoader(_args: LoaderFunctionArgs): Promise<MediatorsLoaderData> {
  const mediators = await apiService.user.getAllMediators({
    page: 1,
    take: 50,
    order: 'ASC',
    orderBy: 'createdAt',
  });
  return { mediators };
}
