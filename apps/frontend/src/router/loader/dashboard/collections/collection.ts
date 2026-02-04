import { LoaderFunctionArgs } from 'react-router-dom';

import { apiService } from '../../../../services/api';
import { CollectionResponseDto } from '../../../../services/api/collections';

export interface DashboardEditCollectionLoaderData {
  collection: CollectionResponseDto;
}

export const dashboardEditCollectionLoader = async ({
  params,
}: LoaderFunctionArgs<unknown>): Promise<DashboardEditCollectionLoaderData> => {
  if (!params.collectionId) {
    throw new Error('No collectionId provided');
  }

  const collection = await apiService.collection.getByIdSelf(params.collectionId);

  return {
    collection,
  };
};
