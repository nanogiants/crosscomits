import { GetPostsSortBy, PostResponseDto } from '../services/api/posts';

import { sortByKey } from './array';

export const sortPostsBySortBy = (post: PostResponseDto[], sortBy: GetPostsSortBy | null) => {
  if (sortBy === 'most-viewed') {
    return sortByKey(post, 'seenCount');
  }
  if (sortBy === 'newest') {
    return sortByKey(post, 'createdAt');
  }
  if (sortBy === 'most-popular') {
    return sortByKey(post, 'upvotes');
  }
  return post;
};
