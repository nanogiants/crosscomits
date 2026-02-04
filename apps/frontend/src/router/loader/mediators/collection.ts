import { LoaderFunctionArgs, redirect } from 'react-router-dom';

import { replaceRouteParams, ROUTE_SEGEMENTS } from '../..';
import { apiService } from '../../../services/api';

export const mediatorsCollectionLoader = async ({ params }: LoaderFunctionArgs<unknown>) => {
  if (!params.collectionId) {
    throw new Error('No collectionId provided');
  }
  if (!params.mediatorId) {
    throw new Error('No mediatorId provided');
  }

  try {
    const collection = await apiService.collection.getById(params.collectionId);
    return {
      collection,
      navlinkPrefix: replaceRouteParams(`${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.COLLECTION}`, {
        mediatorId: params.mediatorId,
        collectionId: params.collectionId,
      }),
    };
  } catch (error) {
    return redirect(ROUTE_SEGEMENTS.NOT_FOUND);
  }
};
