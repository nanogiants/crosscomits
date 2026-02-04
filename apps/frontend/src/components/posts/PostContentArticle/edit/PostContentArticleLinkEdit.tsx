import { TextField } from '@mui/material';
import React, { useEffect, useState } from 'react';

import { ArticleLinkContent } from '../../../../services/api/posts';

import { ArticleLinkContentEdit } from './props';

interface Props {
  content: ArticleLinkContentEdit;
  onChange: (content: ArticleLinkContent) => void;
  style?: React.CSSProperties;
}

export const PostContentArticleLinkEdit: React.FC<Props> = ({ content, onChange, style }) => {
  const [link, setLink] = useState(content.value?.link ?? '');
  const [prefix, setPrefix] = useState(content.value?.prefix ?? '');

  useEffect(() => {
    if (!link && !prefix) {
      return;
    }
    onChange({
      type: 'link',
      value: { link, prefix },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link, prefix]);

  return (
    <div style={style}>
      <TextField label="Prefix" value={prefix} onChange={e => setPrefix(e.target.value)} variant="standard" />
      <TextField label="Link" value={link} onChange={e => setLink(e.target.value)} variant="standard" />
    </div>
  );
};

export default PostContentArticleLinkEdit;
