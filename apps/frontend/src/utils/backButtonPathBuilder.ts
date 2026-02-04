import { replaceRouteParams, ROUTE_SEGEMENTS } from '../router';

export const backButtonPathBuilder = (mediatorId?: string, collectionId?: string, postId?: string) => {
  if (mediatorId && collectionId) {
    // If both mediatorId and collectionId are present, choose based on postId
    const basePath = replaceRouteParams(`${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.COLLECTION}`, { mediatorId, collectionId });
    return postId ? basePath : replaceRouteParams(`${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.COLLECTIONS}`, { mediatorId });
  }

  if (mediatorId && !collectionId) {
    // Only mediatorId is present
    return ROUTE_SEGEMENTS.MEDIATORS;
  }

  if (collectionId) {
    // If only collectionId is present, choose based on postId
    return postId ? replaceRouteParams(`${ROUTE_SEGEMENTS.COLLECTION}`, { collectionId }) : ROUTE_SEGEMENTS.COLLECTIONS;
  }

  return undefined;
};
