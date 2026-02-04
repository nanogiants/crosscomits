import React from 'react';

import { HymnContent } from '../../../../services/api/posts';
import { HymnViewer } from '../../../HymnViewer';

interface Props {
  content: HymnContent;
}

export const PostContentHymnLive: React.FC<Props> = ({ content }) => {
  return <HymnViewer hymnKey={content.value.hymn} />;
};
