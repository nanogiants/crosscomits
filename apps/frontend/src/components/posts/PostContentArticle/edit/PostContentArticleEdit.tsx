import { FunctionComponent } from 'react';

import { ArticleContent } from '../../../../services/api/posts';

import PostContentArticleLinkEdit from './PostContentArticleLinkEdit';
import PostContentArticleTextEdit from './PostContentArticleTextEdit';
import { ArticleContentEdit } from './props';

interface Props {
  content: ArticleContentEdit;
  onChange: (content: ArticleContent) => void;
  style?: React.CSSProperties;
}

export const PostContentArticleEdit: FunctionComponent<Props> = ({ content, onChange, style }) => {
  switch (content.type) {
    case 'link':
      return <PostContentArticleLinkEdit content={content} onChange={onChange} style={style} />;
    case 'text':
      return <PostContentArticleTextEdit content={content} onChange={onChange} style={style} />;
    default:
      return null;
  }
};
