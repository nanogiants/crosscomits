import { Post } from '../../../../post/entities/post.entity';
import { User } from '../../../../user/entities/user.entity';

export const postFactory = (options: Partial<Post> = {}): Post => {
  return {
    id: options.id || 'post-1',
    title: options.title || 'Test Post',
    subheader: options.subheader || 'Test Subheader',
    image: options.image || 'test-image-id',
    publishedAt: options.publishedAt || null,
    upvotes: options.upvotes || 0,
    seenCount: options.seenCount || 0,
    downloadable: options.downloadable ?? true,
    content: options.content || [{ type: 'text', value: { text: ['Test Content'] } }],
    user: options.user || new User(),
    collectionPosts: options.collectionPosts || [],
    tags: options.tags || [],
    type: options.type || 'article',
    status: options.status || 'draft',
    createdAt: options.createdAt || new Date(),
    updatedAt: options.updatedAt || new Date(),
    ...options,
  };
};
