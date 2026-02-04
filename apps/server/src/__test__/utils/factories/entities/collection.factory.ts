import { Collection } from '../../../../collection/entities/collection.entity';
import { User } from '../../../../user/entities/user.entity';

export const collectionFactory = (options: Partial<Collection> = {}): Collection => {
  return {
    id: options.id || 'collection-1',
    title: options.title || 'Test Collection',
    subheader: options.subheader || 'Test Subheader',
    image: options.image || 'test-image-id',
    publishedAt: options.publishedAt || null,
    downloadable: options.downloadable ?? true,
    seenCount: options.seenCount || 0,
    upvotes: options.upvotes || 0,
    user: options.user || new User(),
    collectionPosts: options.collectionPosts || [],
    createdAt: options.createdAt || new Date(),
    updatedAt: options.updatedAt || new Date(),
    ...options,
  };
};
