import { FunctionComponent } from 'react';

import { ArticleContent, H5PContent, HymnContent, PostContentType, PostType } from '../../services/api/posts';

import { PostContentArticles } from './PostContentArticle/PostContentArticles';
import { PostContentH5P } from './PostContentH5P/PostContentH5P';
import { PostContentHymn } from './PostContentHymn/PostContentHymn';

interface Props {
  type: PostType;
  contents: PostContentType;
}

export const PostContents: FunctionComponent<Props> = ({ type, contents }) => {
  if (type === 'article') {
    return <PostContentArticles contents={contents as ArticleContent[]} />;
  }
  if (type === 'hymn') {
    return <PostContentHymn contents={contents as HymnContent[]} />;
  }
  if (type === 'h5p') {
    return <PostContentH5P contents={contents as H5PContent[]} />;
  }
  return null;
};
