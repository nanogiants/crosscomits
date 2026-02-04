import { LoaderFunctionArgs, redirect } from 'react-router-dom';

import { replaceRouteParams, ROUTE_SEGEMENTS } from '../..';
import { apiService } from '../../../services/api';
import { CollectionResponseDto } from '../../../services/api/collections';

export interface CollectionLoaderData {
  collection: CollectionResponseDto;
  navlinkPrefix: string;
}

export const collectionLoader = async ({ params }: LoaderFunctionArgs<unknown>) => {
  if (!params.collectionId) {
    throw new Error('No collectionId provided');
  }

  try {
    const collection = await apiService.collection.getById(params.collectionId);
    return {
      collection,
      navlinkPrefix: replaceRouteParams(`${ROUTE_SEGEMENTS.COLLECTION}`, {
        collectionId: params.collectionId,
      }),
    };
  } catch (error) {
    return redirect(ROUTE_SEGEMENTS.NOT_FOUND);
  }
};
