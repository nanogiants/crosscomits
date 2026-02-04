import React from 'react';

import { HymnContent } from '../../../../services/api/posts';
import { HymnViewer } from '../../../HymnViewer';

import { HymnContentEditSelection } from './PostContentHymnEditSelection';
import { HymnContentEdit } from './props';

interface Props {
  content: HymnContentEdit;
  onChange: (content: HymnContent) => void;
  style?: React.CSSProperties;
}

export const PostContentHymnEdit: React.FC<Props> = ({ content, onChange }) => {
  if (content.value?.hymn) {
    return <HymnViewer hymnKey={content.value?.hymn} />;
  }
  return (
    <HymnContentEditSelection
      onSelect={v =>
        onChange({
          type: 'hymn',
          value: { hymn: v },
        })
      }></HymnContentEditSelection>
  );
};

export default PostContentHymnEdit;
