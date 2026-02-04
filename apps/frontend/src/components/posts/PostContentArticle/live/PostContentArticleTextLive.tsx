import React from 'react';

import { ArticleTextContent } from '../../../../services/api/posts';
import WysiwygEditor from '../../../wysiwyg/WysiwygEditor';

interface Props {
  content: ArticleTextContent;
}

export const PostContentArticleTextLive: React.FC<Props> = ({ content }) => {
  return <WysiwygEditor value={content.value.text} readonly={true}></WysiwygEditor>;
};

export default PostContentArticleTextLive;
