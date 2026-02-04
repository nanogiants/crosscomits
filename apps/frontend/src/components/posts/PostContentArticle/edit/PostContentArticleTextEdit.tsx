import React from 'react';

import { ArticleTextContent } from '../../../../services/api/posts';
import WysiwygEditor from '../../../wysiwyg/WysiwygEditor';

import { ArticleTextContentEdit } from './props';

interface Props {
  content: ArticleTextContentEdit;
  onChange: (content: ArticleTextContent) => void;
  style?: React.CSSProperties;
}

export const PostContentArticleTextEdit: React.FC<Props> = ({ content, onChange, style }) => {
  return (
    <WysiwygEditor
      style={style}
      value={
        content.value?.text ?? [
          {
            type: 'paragraph',
            children: [{ text: '' }],
          },
        ]
      }
      onChange={v => {
        onChange({
          type: 'text',
          value: { text: v },
        });
      }}></WysiwygEditor>
  );
};

export default PostContentArticleTextEdit;
