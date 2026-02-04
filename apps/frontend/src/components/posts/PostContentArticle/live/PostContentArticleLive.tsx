import { FunctionComponent } from 'react';

import { ArticleContent } from '../../../../services/api/posts';

import PostContentArticleLinkLive from './PostContentArticleLinkLive';
import PostContentArticleTextLive from './PostContentArticleTextLive';

interface Props {
  content: ArticleContent;
}

export const PostContentArticleLive: FunctionComponent<Props> = ({ content }) => {
  switch (content.type) {
    case 'link':
      return <PostContentArticleLinkLive content={content} />;
    case 'text':
      return <PostContentArticleTextLive content={content} />;
    default:
      return null;
  }
};
