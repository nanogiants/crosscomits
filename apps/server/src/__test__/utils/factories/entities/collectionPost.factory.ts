import { CollectionPost } from '../../../../collection/entities/collectionPost.entity';

import { collectionFactory } from './collection.factory';
import { postFactory } from './post.factory';

export const collectionPostFactory = (options: Partial<CollectionPost> = {}): CollectionPost => {
  return {
    id: options.id || 'collection-post-1',
    order: options.order ?? 0,
    collection: options.collection || collectionFactory(),
    post: options.post || postFactory(),
    ...options,
  };
};
